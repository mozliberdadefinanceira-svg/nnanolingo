import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { LEVELS, enAnswers, ptOf } from "./content";
import { matchKind } from "./speech";
import { teacherPassed, voiceExamPassed, TEACHER_DAILY_LIMIT } from "./class-journey";

const input = z.object({ level: z.number().int().min(1).max(16), mode: z.enum(["teacher", "exam_voice"]).default("teacher") });
export const getClassVoice = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth])
  .inputValidator((value) => input.parse(value)).handler(async ({ context, data }) => {
    const [attempts, entry, role] = await Promise.all([
      context.supabase.from("class_voice_attempts").select("id,status,score,feedback,mistakes,review_completed_at,created_at,duration_ms").eq("user_id", context.userId).eq("class_number", data.level).eq("mode", data.mode).order("created_at", { ascending: false }).limit(100),
      context.supabase.from("class_exam_entries").select("entered_at").eq("user_id", context.userId).eq("class_number", data.level).maybeSingle(),
      context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" }),
    ]);
    if (attempts.error || entry.error || role.error) throw new Error("Não foi possível consultar o encontro.");
    const admin = role.data === true, latest = attempts.data?.[0] ?? null;
    const passed = attempts.data?.some(a => a.status === "passed" && (data.mode === "teacher" ? teacherPassed(a.score) : voiceExamPassed(a.score))) ?? false;
    const day = new Date().toISOString().slice(0, 10);
    const used = attempts.data?.filter(a => a.created_at.slice(0, 10) === day).length ?? 0;
    const closed = data.mode === "teacher" && !!entry.data;
    const reviewRequired = !!latest && ["failed", "interrupted"].includes(latest.status) && !latest.review_completed_at && !passed;
    return { admin, latest, passed, closed, reviewRequired, attemptsLeft: admin ? TEACHER_DAILY_LIMIT : Math.max(0, TEACHER_DAILY_LIMIT - used) };
  });

export const prepareClassVoice = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((value) => input.parse(value)).handler(async ({ context, data }) => {
    const result = await context.supabase.rpc("prepare_class_voice", { _class: data.level, _mode: data.mode });
    if (result.error || !result.data) throw new Error(result.error?.message ?? "Não foi possível preparar o encontro.");
    return { ticket: `class:${result.data}` };
  });

export const enterClassExam = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ level: z.number().int().min(1).max(16) }).parse(value))
  .handler(async ({ context, data }) => {
    const result = await context.supabase.rpc("enter_class_exam", { _class: data.level });
    if (result.error) throw new Error(result.error.message);
    return { entered: true };
  });

async function reviewItems(context: { supabase: import("@supabase/supabase-js").SupabaseClient<import("@/integrations/supabase/types").Database>; userId: string }, level: number) {
  const result = await context.supabase.from("class_voice_attempts").select("id,status,mistakes,review_completed_at").eq("user_id", context.userId).eq("class_number", level).eq("mode", "teacher").order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (result.error || !result.data || !["failed", "interrupted"].includes(result.data.status)) throw new Error("Não há revisão pendente.");
  const words = LEVELS.find(l => l.n === level)?.topics.flatMap(t => [...t.words, ...(t.combos ?? [])]) ?? [];
  const mistakes = Array.isArray(result.data.mistakes) ? result.data.mistakes.filter((x): x is string => typeof x === "string") : [];
  const focused = words.filter(w => mistakes.includes(w.id));
  return { attempt: result.data, words: (focused.length ? focused : words).slice(0, 8) };
}
export const getTeacherReview = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ level: z.number().int().min(1).max(16) }).parse(value))
  .handler(async ({ context, data }) => {
    const review = await reviewItems(context, data.level);
    return review.words.map(w => ({ id: w.id, prompt: ptOf(w, "mz"), answer: w.en }));
  });
export const submitTeacherReview = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ level: z.number().int().min(1).max(16), answers: z.array(z.string().max(1000)).max(8) }).parse(value))
  .handler(async ({ context, data }) => {
    const review = await reviewItems(context, data.level);
    const correct = review.words.filter((w, i) => matchKind([data.answers[i] ?? ""], enAnswers(w)) !== "wrong").length;
    const passed = review.words.length > 0 && correct === review.words.length && data.answers.length === review.words.length;
    if (passed) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const saved = await supabaseAdmin.from("class_voice_attempts").update({ review_completed_at: new Date().toISOString() }).eq("id", review.attempt.id).eq("user_id", context.userId).in("status", ["failed", "interrupted"]);
      if (saved.error) throw new Error("Não foi possível guardar a revisão.");
    }
    return { passed, correct, total: review.words.length };
  });