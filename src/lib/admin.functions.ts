import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { accessChangeSchema, requireAdminRole, studentSchema } from "./admin";

export const getAdminStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (error) throw new Error("Não foi possível verificar o acesso de administrador.");
  return data === true;
});
export const getAdminStudents = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  requireAdminRole(role.data, !!role.error);
  const { data, error } = await context.supabase.rpc("admin_students");
  if (error) throw new Error("Não foi possível carregar os alunos. Tenta novamente.");
  return studentSchema.array().parse(data);
});
export const changeStudentAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => accessChangeSchema.parse(input)).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  requireAdminRole(role.data, !!role.error);
  const assignment = data.fullAccess
    ? await context.supabase.rpc("admin_assign_paid_plan", { _user: data.userId, _plan: "advanced", _key: crypto.randomUUID() })
    : null;
  const { error } = assignment ?? await context.supabase.from("student_access").upsert({ user_id: data.userId, full_access: false, plan: "free", plan_expires_at: null, temporary_expires_at: null, free_from: null, free_to: null, changed_by: context.userId, updated_at: new Date().toISOString() });
  if (error) throw new Error("Não foi possível alterar o acesso. Tenta novamente.");
  if (assignment?.data) {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { notifyPaymentById } = await import("./notifications.server");
    await notifyPaymentById(supabaseAdmin, assignment.data).catch(notificationError => console.error("Payment push failed", notificationError instanceof Error ? notificationError.message : "unknown"));
  }
  return { userId: data.userId, fullAccess: data.fullAccess };
});
