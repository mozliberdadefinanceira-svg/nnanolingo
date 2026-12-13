import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { ALL_WORDS } from "./content";
import { VOICE_EXAM_TEXTS } from "./voice-exam-content";
export const getDefenseRecovery = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("class_voice_attempts").select("id,class_number,mode,status,mistakes,feedback").eq("user_id",context.userId).in("status",["failed","interrupted","passed"]).order("created_at",{ascending:false}).limit(40);
  if(error) throw new Error("Não foi possível consultar as dificuldades da leitura.");
  return (data ?? []).flatMap(a=>{
    const ids=Array.isArray(a.mistakes)?a.mistakes.filter((x):x is string=>typeof x==="string"):[];
    const words=ids.flatMap(id=>{const w=ALL_WORDS.find(w=>w.id===id);return w?[{source:a.id,id:w.id,en:w.en,pt:w.pt,help:w.note ?? a.feedback,kind:"word" as const}]:[];});
    if(a.mode==="exam_voice" && a.status!=="passed" && (a.class_number===12||a.class_number===16)) return [...words,{source:a.id,id:`defense-reading-${a.class_number}`,en:VOICE_EXAM_TEXTS[a.class_number],pt:a.feedback || "Explica a ideia principal, causas e consequências.",help:a.feedback || "Lê por parágrafos, resume cada um e usa exemplos do texto.",kind:"reading" as const}];
    return words;
  });
});
export const getAppNotifications = createServerFn({ method:"POST" }).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data,error}=await context.supabase.from("lilas_notifications").select("id,message,read_at").eq("user_id",context.userId).is("read_at",null).order("created_at",{ascending:false}).limit(5);
 if(error)throw new Error("Não foi possível consultar as mensagens da equipa.");return data ?? [];
});
