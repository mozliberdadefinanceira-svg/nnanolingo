import { createServerFn } from "@tanstack/react-start";
import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireAdminRole, studentSchema } from "./admin";
import { calculateLilas, lilasPurchaseSchema, PIX_LILAS_KEY } from "./lilas";
import { firstName, parseMoney } from "./payment-ai";
import { readPaymentSettings, type PaymentSettings } from "./payments";

const pricesSchema = z.object({
  textPrice: z.number().int().min(0).max(10000),
  economyPerMinute: z.number().int().min(0).max(10000),
  premiumPerMinute: z.number().int().min(0).max(10000),
});

function recipientFor(settings: PaymentSettings, country: "MZ" | "BR", method: string) {
  if (country === "BR") return settings.br.holder;
  if (method === "bank") return settings.mz.bank.holder;
  return settings.mz[method === "emola" ? "emola" : "mpesa"].holder;
}

function toBase64(bytes: Uint8Array) {
  let binary = "";
  for (let index = 0; index < bytes.length; index += 1) binary += String.fromCharCode(bytes[index] ?? 0);
  return btoa(binary);
}

type ReceiptAnalysis = { recipient_name: string; amount: string; is_receipt: boolean };

async function analyzeReceipt(input: { text?: string; bytes?: Uint8Array; mime?: string }): Promise<ReceiptAnalysis | null> {
  const instructions = "Read a payment receipt for M-Pesa, e-Mola, bank transfer or Pix. Extract the RECIPIENT (the person or business who received the money), never the payer, and the amount paid. Return JSON only. If it is not a receipt, set is_receipt=false.";
  const content = input.bytes
    ? [
        { type: "input_text" as const, text: "Read this receipt." },
        { type: "input_image" as const, detail: "high" as const, image_url: `data:${input.mime || "image/jpeg"};base64,${toBase64(input.bytes)}` },
      ]
    : `Receipt text supplied by the student:\n${input.text ?? ""}`;
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions,
    input: [{ role: "user", content }],
    text: { format: { type: "json_schema", name: "lilas_receipt", strict: true, schema: {
      type: "object", additionalProperties: false,
      required: ["recipient_name", "amount", "is_receipt"],
      properties: { recipient_name: { type: "string" }, amount: { type: "string" }, is_receipt: { type: "boolean" } },
    } } },
  });
  let output = "";
  for await (const event of stream) if (event.type === "response.output_text.delta") output += event.delta;
  try { return JSON.parse(output) as ReceiptAnalysis; } catch { return null; }
}

export const getLilasOverview = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [wallet, prices, requests, notifications, payment, profile] = await Promise.all([
    context.supabase.from("lilas_wallets").select("balance,economy_seconds,premium_seconds,updated_at").eq("user_id", context.userId).maybeSingle(),
    context.supabase.from("lilas_settings").select("text_price,economy_per_minute,premium_per_minute").eq("id", 1).single(),
    context.supabase.from("lilas_purchase_requests").select("id,country,method,amount,lilas,ai_lilas,ai_note,status,rejection_reason,created_at,reviewed_at").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(20),
    context.supabase.from("lilas_notifications").select("id,message,created_at,read_at").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(20),
    context.supabase.rpc("student_payment_info"),
    context.supabase.from("profiles").select("country").eq("id", context.userId).single(),
  ]);
  if (wallet.error || prices.error || requests.error || notifications.error || payment.error || profile.error) throw new Error("Não foi possível carregar as tuas Lilas.");
  const settings = readPaymentSettings(payment.data);
  return {
    balance: wallet.data?.balance ?? 0,
    economySeconds: Number(wallet.data?.economy_seconds ?? 0),
    premiumSeconds: Number(wallet.data?.premium_seconds ?? 0),
    prices: {
      textPrice: prices.data?.text_price ?? 2,
      economyPerMinute: prices.data?.economy_per_minute ?? 10,
      premiumPerMinute: prices.data?.premium_per_minute ?? 20,
    },
    requests: requests.data ?? [],
    notifications: notifications.data ?? [],
    settings,
    pixKey: PIX_LILAS_KEY,
    supportNumber: settings.mz.mpesa.number,
    country: profile.data?.country === "BR" ? "BR" as const : "MZ" as const,
  };
});

export const submitLilasPurchase = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => lilasPurchaseSchema.parse(input))
  .handler(async ({ context, data }) => {
    if (data.proofPath && !data.proofPath.startsWith(`${context.userId}/`)) throw new Error("Comprovativo inválido.");
    const info = await context.supabase.rpc("student_payment_info");
    if (info.error) throw new Error("Não foi possível confirmar os dados de pagamento.");
    const settings = readPaymentSettings(info.data);
    const recipient = recipientFor(settings, data.country, data.method);
    const lilas = calculateLilas(data.amount, data.country);
    const inserted = await context.supabase.from("lilas_purchase_requests").insert({
      user_id: context.userId, country: data.country, method: data.method, amount: data.amount, lilas,
      proof_text: data.proofText, proof_path: data.proofPath, recipient_name: recipient,
    }).select("id").single();
    if (inserted.error || !inserted.data) throw new Error(inserted.error?.code === "23505" ? "Já tens um pedido à espera de análise." : "Não foi possível enviar o pedido.");

    await (await import("./area-notifications.server")).flushAreaNotificationsQuietly();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let note = "IA indisponível; verificação manual pelo administrador.";
    let aiName = "", aiAmount: number | null = null, aiLilas: number | null = null;
    try {
      let proof: { text?: string; bytes?: Uint8Array; mime?: string } = { text: data.proofText };
      if (data.proofPath) {
        const file = await supabaseAdmin.storage.from("payment-proofs").download(data.proofPath);
        if (file.error || !file.data) throw new Error("Receipt download failed");
        proof = { bytes: new Uint8Array(await file.data.arrayBuffer()), mime: file.data.type || "image/jpeg" };
      }
      const analysis = await analyzeReceipt(proof);
      if (analysis?.is_receipt) {
        aiName = analysis.recipient_name.trim();
        aiAmount = parseMoney(analysis.amount);
        if (aiAmount !== null && aiAmount > 0) aiLilas = calculateLilas(aiAmount, data.country);
        const nameOk = firstName(aiName).length > 1 && firstName(aiName) === firstName(recipient);
        const amountOk = aiAmount !== null && Math.abs(aiAmount - data.amount) < 0.5;
        note = `IA leu destinatário: ${aiName || "?"} · valor: ${aiAmount ?? "?"} · ${nameOk ? "primeiro nome confere" : "primeiro nome não confere"} · ${amountOk ? "valor confere" : "valor não confere"}. Aguarda confirmação do administrador.`;
      } else note = "A IA não reconheceu um comprovativo; verificação manual pelo administrador.";
    } catch (error) {
      console.error("Lilas receipt analysis failed", error instanceof GatewayError ? error.code : error instanceof Error ? error.message : error);
    }
    const saved = await supabaseAdmin.from("lilas_purchase_requests").update({ ai_recipient_name: aiName, ai_amount: aiAmount, ai_lilas: aiLilas, ai_note: note }).eq("id", inserted.data.id);
    if (saved.error) console.error("Lilas AI note could not be saved", saved.error.message);
    return { id: String(inserted.data.id), status: "pending" as const };
  });

export const markLilasNotificationsRead = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { error } = await context.supabase.from("lilas_notifications").update({ read_at: new Date().toISOString() }).eq("user_id", context.userId).is("read_at", null);
  if (error) throw new Error("Não foi possível marcar os avisos como lidos.");
  return { ok: true };
});

async function assertAdmin(context: { supabase: any; userId: string }) {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  requireAdminRole(role.data, !!role.error);
}

export const getAdminLilasPanel = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdmin(context);
  const [requests, prices, students, wallets] = await Promise.all([
    context.supabase.from("lilas_purchase_requests").select("id,user_id,country,method,amount,lilas,ai_lilas,ai_recipient_name,ai_amount,ai_note,recipient_name,proof_text,proof_path,status,rejection_reason,created_at").order("created_at", { ascending: false }).limit(200),
    context.supabase.from("lilas_settings").select("text_price,economy_per_minute,premium_per_minute").eq("id", 1).single(),
    context.supabase.rpc("admin_students"),
    context.supabase.from("lilas_wallets").select("user_id,balance"),
  ]);
  if (requests.error || prices.error || students.error || wallets.error) throw new Error("Não foi possível carregar a gestão de Lilas.");
  const list = studentSchema.array().parse(students.data);
  const rows = await Promise.all((requests.data ?? []).map(async (row) => {
    let proofUrl = "";
    if (row.proof_path) {
      const signed = await context.supabase.storage.from("payment-proofs").createSignedUrl(row.proof_path, 3600);
      proofUrl = signed.data?.signedUrl ?? "";
    }
    const student = list.find((item) => item.id === row.user_id);
    return { ...row, name: student?.name ?? "", contact: student?.contact ?? "", proofUrl };
  }));
  return {
    requests: rows,
    students: list.map((student) => ({ id: student.id, name: student.name, contact: student.contact, balance: wallets.data?.find((wallet) => wallet.user_id === student.id)?.balance ?? 0 })),
    prices: { textPrice: prices.data?.text_price ?? 2, economyPerMinute: prices.data?.economy_per_minute ?? 10, premiumPerMinute: prices.data?.premium_per_minute ?? 20 },
  };
});

export const reviewLilasPurchase = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid(), approve: z.boolean(), reason: z.string().trim().max(1000).default("") }).refine((value) => value.approve || value.reason.length >= 3, "Escreve o motivo da recusa.").parse(input))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const result = await context.supabase.rpc("review_lilas_purchase", { _id: data.id, _approve: data.approve, _reason: data.reason });
    if (result.error) throw new Error("Não foi possível guardar a decisão. Confirma se o pedido ainda está pendente.");
    if (data.approve) {
      const request = await context.supabase.from("lilas_purchase_requests").select("user_id,lilas,ai_lilas").eq("id", data.id).single();
      if (request.data) {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { notifyAccount } = await import("./notifications.server");
        await notifyAccount(supabaseAdmin, request.data.user_id, "lilas_released", `lilas_released:${data.id}`, { n: request.data.ai_lilas || request.data.lilas }).catch(error => console.error("Lilas push failed", error instanceof Error ? error.message : "unknown"));
      }
    }
    return result.data;
  });

export const adjustStudentLilas = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ userId: z.string().uuid(), delta: z.number().int().min(-1000000).max(1000000).refine((value) => value !== 0), reason: z.string().trim().min(3).max(1000) }).parse(input))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const result = await context.supabase.rpc("admin_adjust_lilas", { _user: data.userId, _delta: data.delta, _reason: data.reason });
    if (result.error) throw new Error(result.error.message.includes("negative") ? "O ajuste não pode deixar o saldo negativo." : "Não foi possível ajustar as Lilas.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { notifyAccount } = await import("./notifications.server");
    await notifyAccount(supabaseAdmin, data.userId, "lilas_adjusted", `lilas_adjusted:${crypto.randomUUID()}`, { motivo: data.reason }).catch(error => console.error("Lilas push failed", error instanceof Error ? error.message : "unknown"));
    return result.data;
  });

export const saveLilasPrices = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => pricesSchema.parse(input))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("lilas_settings").update({ text_price: data.textPrice, economy_per_minute: data.economyPerMinute, premium_per_minute: data.premiumPerMinute, updated_by: context.userId, updated_at: new Date().toISOString() }).eq("id", 1);
    if (error) throw new Error("Não foi possível guardar os preços.");
    return data;
  });
