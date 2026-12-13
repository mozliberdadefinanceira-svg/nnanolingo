import { planPrice } from "./launch-offer";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireAdminRole } from "./admin";
import { paymentDestinationReady, readPaymentSettings } from "./payments";
import { asPlan, paymentImagePathSchema, paymentRequestSchema, reviewSchema, setPlanSchema } from "./plans";

export const getPaymentImageUrl = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ path: paymentImagePathSchema }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const result = await supabaseAdmin.storage.from("payment-images").createSignedUrl(data.path, 3600);
    if (result.error || !result.data?.signedUrl) throw new Error("Não foi possível abrir a imagem de pagamento.");
    const signed = new URL(result.data.signedUrl);
    const publicBase = process.env["VITE_SUPABASE_URL"];
    if (publicBase) {
      const browserBase = new URL(publicBase);
      signed.protocol = browserBase.protocol;
      signed.host = browserBase.host;
    }
    return signed.toString();
  });

export const getMyPlan = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.rpc("my_plan");
  if (error) throw new Error("Não foi possível verificar o teu plano.");
  return asPlan(data);
});

export const getLaunchOffer = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.rpc("claim_launch_offer");
  if (error) throw new Error("Não foi possível verificar a tua promoção.");
  return data ? z.object({ basic_price: z.number(), advanced_price: z.number(), created_at: z.string(), expires_at: z.string() }).parse(data) : null;
});

export const claimLaunchOffer = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.rpc("claim_launch_offer");
  if (error) throw new Error("Não foi possível verificar a tua promoção.");
  return data ? z.object({ basic_price: z.number(), advanced_price: z.number(), created_at: z.string(), expires_at: z.string() }).parse(data) : null;
});

export const getCheckout = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [plan, info, profile, requests, expiry, offer, entitlements] = await Promise.all([
    context.supabase.rpc("my_plan"), context.supabase.rpc("student_payment_info"),
    context.supabase.from("profiles").select("country,whatsapp").eq("id", context.userId).maybeSingle(),
    context.supabase.from("payment_requests").select("id, plan, amount, method, status, rejection_reason, created_at, ai_approved_at").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(10),
    context.supabase.rpc("my_plan_expiry"),
    context.supabase.rpc("claim_launch_offer"),
    context.supabase.from("plan_entitlements").select("plan,paid_amount,expires_at,months,lilas_granted").eq("user_id",context.userId).is("revoked_at",null).order("expires_at",{ascending:false}).limit(1).maybeSingle(),
  ]);
  if (plan.error || info.error || profile.error || requests.error || offer.error || entitlements.error) throw new Error("Não foi possível carregar os planos.");
  return { plan: asPlan(plan.data), settings: readPaymentSettings(info.data), whatsapp: profile.data?.whatsapp ?? "", country: profile.data?.country === "BR" ? "BR" as const : "MZ" as const, requests: requests.data ?? [], expiresAt: expiry.error ? null : (expiry.data as string | null), offer: offer.data ? z.object({ basic_price: z.number(), advanced_price: z.number(), created_at: z.string(), expires_at: z.string() }).parse(offer.data) : null, entitlement: entitlements.data };
});

export const submitPaymentRequest = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((i: unknown) => paymentRequestSchema.parse(i)).handler(async ({ context, data }) => {
  if (data.proofPath && !data.proofPath.startsWith(`${context.userId}/`)) throw new Error("Comprovativo inválido.");
  const info = await context.supabase.rpc("student_payment_info");
  if (info.error) throw new Error("Não foi possível verificar os dados de pagamento.");
  const s = readPaymentSettings(info.data);
  if (!paymentDestinationReady(s, data.method, data.plan)) throw new Error("Este método de pagamento ainda não foi configurado pela equipa. Escolhe outro método ou tenta mais tarde.");
  // Cloud enforces signup eligibility and expiry again inside the payment transaction.
  const offer = await context.supabase.rpc("claim_launch_offer");
  if (offer.error) throw new Error("Não foi possível verificar a promoção.");
  const amount = planPrice(s, data.plan, data.country === "BR" ? "br" : "mz", offer.data ? z.object({ basic_price: z.number(), advanced_price: z.number(), created_at: z.string(), expires_at: z.string() }).parse(offer.data) : null, new Date());
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  // Resending replaces a request that is still waiting for the admin (never one the AI already approved).
  await supabaseAdmin.from("payment_requests").delete().eq("user_id", context.userId).eq("status", "pending").is("ai_approved_at", null);
  const { data: row, error } = await context.supabase.from("payment_requests").insert({ user_id: context.userId, plan: data.plan, country: data.country, method: data.method, reference: data.reference, proof_path: data.proofPath, amount }).select("id, amount").single();
  if (error || !row) throw new Error(error?.code === "23505" ? "O teu pagamento já foi pré-aprovado. Aguarda a confirmação do administrador." : "Não foi possível enviar. Confirma os dados e tenta novamente.");
  // The administrator hears about the receipt at once, even with the app closed.
  await (await import("./area-notifications.server")).flushAreaNotificationsQuietly();
  let aiApproved = false;
  const profile = await supabaseAdmin.from("profiles").select("name").eq("id",context.userId).maybeSingle();
  if (profile.data?.name) {
    let receipt: {bytes?: Uint8Array; mime?: string; text?: string} = { text: data.reference };
    if (data.proofPath) {
      const file = await supabaseAdmin.storage.from("payment-proofs").download(data.proofPath);
      const mime=file.data?.type ?? "";
      if (file.data && (mime.startsWith("image/") || mime === "application/pdf")) receipt={bytes:new Uint8Array(await file.data.arrayBuffer()),mime};
      else receipt={};
    }
    if (receipt.bytes || receipt.text) {
      const { verifyReceipt } = await import("./payment-ai.server");
      const v=await verifyReceipt({...receipt,studentName:profile.data.name,expected:row.amount || amount});
      const bytes=receipt.bytes ?? new TextEncoder().encode(data.reference.trim());
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new Uint8Array(bytes).buffer)),b=>b.toString(16).padStart(2,"0")).join("");
      const saved=await supabaseAdmin.rpc("record_receipt_verdict",{_id:row.id,_approved:v.approved,_note:v.note,_hash:hash});
      aiApproved=v.approved && !saved.error;
      if (aiApproved) {
        const { notifyPaymentById } = await import("./notifications.server");
        await notifyPaymentById(supabaseAdmin, row.id).catch(error => console.error("Payment push failed", error instanceof Error ? error.message : "unknown"));
      }
    }
  }
  return { ok: true, aiApproved };
});

const requestRow = z.object({ id: z.string(), user_id: z.string(), plan: z.string(), country: z.string(), method: z.string(), reference: z.string(), proof_path: z.string(), amount: z.string(), status: z.string(), rejection_reason: z.string(), created_at: z.string(), ai_approved_at: z.string().nullable(), ai_note: z.string() });
export const getPendingPaymentCount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  requireAdminRole(role.data, !!role.error);
  const { count, error } = await context.supabase.from("payment_requests").select("id", { count: "exact", head: true }).eq("status", "pending");
  if (error) throw new Error("Não foi possível contar os pagamentos pendentes.");
  return count ?? 0;
});
export const listPaymentRequests = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  requireAdminRole(role.data, !!role.error);
  const { data, error } = await context.supabase.from("payment_requests").select("id, user_id, plan, country, method, reference, proof_path, amount, status, rejection_reason, created_at, ai_approved_at, ai_note").order("created_at", { ascending: false }).limit(200);
  if (error) throw new Error("Não foi possível carregar as solicitações.");
  const rows = requestRow.array().parse(data);
  const students = await context.supabase.rpc("admin_students");
  if (students.error) throw new Error("Não foi possível carregar os alunos.");
  const list = (Array.isArray(students.data) ? students.data : []) as { id: string; name: string; contact: string }[];
  return Promise.all(rows.map(async r => {
    const s = list.find(x => x.id === r.user_id);
    let proofUrl = "";
    if (r.proof_path) {
      const result = await context.supabase.storage.from("payment-proofs").createSignedUrl(r.proof_path, 3600);
      if (result.error) throw new Error("Não foi possível abrir um comprovativo. Tenta novamente.");
      proofUrl = result.data?.signedUrl ?? "";
    }
    return { ...r, name: s?.name ?? "", contact: s?.contact ?? "", proofUrl };
  }));
});


export const reviewPaymentRequest = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((i: unknown) => reviewSchema.parse(i)).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  requireAdminRole(role.data, !!role.error);
  // The database trigger changes access and the decision in the same transaction.
  const { data: req, error } = await context.supabase.from("payment_requests").update({ status: data.approve ? "approved" : "rejected", rejection_reason: data.approve ? "" : data.reason, reviewed_by: context.userId, reviewed_at: new Date().toISOString() }).eq("id", data.id).eq("status", "pending").select("user_id, plan").maybeSingle();
  if (error?.code === "23505") throw new Error("Esta transação ou comprovativo já foi aprovado noutro pedido. Verifica a duplicação e rejeita com o motivo adequado.");
  if (error || !req) throw new Error("Esta solicitação já foi tratada ou não foi possível guardar a decisão.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { notifyPaymentById } = await import("./notifications.server");
  await notifyPaymentById(supabaseAdmin, data.id).catch(notificationError => console.error("Payment push failed", notificationError instanceof Error ? notificationError.message : "unknown"));
  return { ok: true };
});

export const getPaymentStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [plan, request] = await Promise.all([
    context.supabase.rpc("my_plan"),
    context.supabase.from("payment_requests").select("id, plan, status, rejection_reason, ai_approved_at").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (plan.error || request.error) throw new Error("Não foi possível verificar a análise do pagamento.");
  return { plan: asPlan(plan.data), request: request.data };
});

export const setStudentPlan = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((i: unknown) => setPlanSchema.parse(i)).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  requireAdminRole(role.data, !!role.error);
  if (data.plan === "free") {
    const { error } = await context.supabase.from("student_access").upsert({ user_id: data.userId, plan: "free", full_access: false, plan_expires_at: null, changed_by: context.userId, updated_at: new Date().toISOString() });
    if (error) throw new Error("Não foi possível alterar o plano.");
  } else {
    const { data: paymentId, error } = await context.supabase.rpc("admin_assign_paid_plan", { _user: data.userId, _plan: data.plan, _key: crypto.randomUUID() });
    if (error) throw new Error("Não foi possível atribuir o plano e as suas Lilas.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { notifyPaymentById } = await import("./notifications.server");
    await notifyPaymentById(supabaseAdmin, paymentId).catch(notificationError => console.error("Payment push failed", notificationError instanceof Error ? notificationError.message : "unknown"));
  }
  return data;
});
