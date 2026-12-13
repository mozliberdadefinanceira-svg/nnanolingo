import { useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { mergeProgress } from "./account";
import { readProgress, replaceProgress, subscribeProgress, type Progress } from "./progress";
import { activateLocalAccount, forgetLocalAccount, localAccountId } from "./local-account";
import { purgeVoiceDatabase } from "./voice-capsules";
import { pingAreaNotifications } from "./area-notifications.functions";

export type CloudSyncStatus = { userId: string | null; phase: "waiting" | "saving" | "saved" };
const initialSync: CloudSyncStatus = { userId: null, phase: "waiting" };
let syncStatus = initialSync;
const syncListeners = new Set<() => void>();
function reportSync(userId: string | null, phase: CloudSyncStatus["phase"]) { syncStatus = { userId, phase }; syncListeners.forEach(fn => fn()); }
export function useCloudSyncStatus() { return useSyncExternalStore(fn => { syncListeners.add(fn); return () => { syncListeners.delete(fn); }; }, () => syncStatus, () => initialSync); }

let stop: (() => void) | null = null;
let current: string | null = null;

async function push(userId: string, p: Progress) {
  const { error } = await supabase.from("user_progress").upsert({ user_id: userId, data: p as unknown as NonNullable<Json>, updated_at: new Date().toISOString() });
  return !error;
}

let lastAreaWake = 0;
/** Throttled so frequent progress saves never flood the server. */
async function wakeAreaNotifications(minGap = 20000) {
  if (typeof navigator === "undefined" || !navigator.onLine || Date.now() - lastAreaWake < minGap) return;
  lastAreaWake = Date.now();
  try { await pingAreaNotifications(); } catch { /* The scheduled job delivers it later. */ }
}

/** Signed-in progress: merge the cloud copy once, then save every change (retrying when back online). */
export async function startCloudSync(userId: string) {
  if (current === userId) return;
  stopCloudSync(); current = userId; activateLocalAccount(userId);
  reportSync(userId, "waiting");
  void purgeVoiceDatabase(null, true).catch(() => undefined);
  let dirty = true, hydrated = false, saving = false, restoring = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const active = () => current === userId && localAccountId() === userId;
  const flush = async () => {
    if (!dirty || !active() || !hydrated || saving || !navigator.onLine) return;
    saving = true; dirty = false; reportSync(userId, "saving");
    let success = false;
    try { success = await push(userId, readProgress()); } catch { /* Retry below. */ }
    saving = false;
    if (!active()) return;
    if (!success) dirty = true;
    reportSync(userId, success && !dirty ? "saved" : "waiting");
    if (success) {
      // Exams, level changes and ranking moves just saved may owe the administrator a notice.
      void wakeAreaNotifications();
      // Fresh offline progress supersedes absence reminders; close any already delivered on this device.
      void import("./push-client").then(({ cancelAwayNotificationsAfterSync }) => cancelAwayNotificationsAfterSync()).catch(() => undefined);
    }
    if (dirty) { clearTimeout(timer); timer = setTimeout(() => void flush(), 15000); }
  };
  const schedule = () => { dirty = true; reportSync(userId, "waiting"); clearTimeout(timer); timer = setTimeout(() => void flush(), 1500); };
  let lastVisit = 0;
  const recordVisit = async () => {
    if (!navigator.onLine || !active() || document.visibilityState === "hidden" || Date.now() - lastVisit < 60000) return;
    const { error } = await supabase.rpc("record_student_visit"); if (!error) lastVisit = Date.now();
  };
  const restore = async () => {
    if (!active() || !navigator.onLine || restoring) return;
    if (hydrated) { await flush(); return; }
    restoring = true;
    try {
      const { data, error } = await supabase.from("user_progress").select("data").eq("user_id", userId).maybeSingle();
      if (!active()) return;
      if (error) { timer = setTimeout(() => void restore(), 15000); return; }
      if (data?.data && typeof data.data === "object") replaceProgress(mergeProgress(readProgress(), data.data as Partial<Progress>));
      const { data: defenses } = await supabase.rpc("my_defense_results");
      if (!active()) return;
      if (defenses) replaceProgress({ ...readProgress(), defensesPassed: defenses.filter(r => r.passed).map(r => r.level) });
      hydrated = true; await flush();
    } catch { if (active()) timer = setTimeout(() => void restore(), 15000); }
    finally { restoring = false; }
  };
  const onHide = () => { if (document.visibilityState === "hidden") void flush(); else { void restore(); void recordVisit(); } };
  const onOnline = () => { void restore(); void recordVisit(); };
  const onOffline = () => { if (active()) reportSync(userId, "waiting"); };
  const unsub = subscribeProgress(schedule);
  window.addEventListener("online", onOnline); window.addEventListener("offline", onOffline);
  document.addEventListener("visibilitychange", onHide);
  stop = () => { unsub(); clearTimeout(timer); window.removeEventListener("online", onOnline); window.removeEventListener("offline", onOffline); document.removeEventListener("visibilitychange", onHide); };
  void recordVisit(); await restore();
  // A new account or invitation has just been recorded: deliver its notice without waiting for the scheduled job.
  void wakeAreaNotifications(0);
}

export function stopCloudSync() { stop?.(); stop = null; current = null; reportSync(null, "waiting"); }

/** Sign-out leaves no learner data behind for the next person on this device. */
export async function flushAndForget() {
  const id = localAccountId();
  if (id && (!navigator.onLine || !(await push(id, readProgress())))) throw new Error("Liga a internet para guardar o teu progresso na nuvem antes de sair. Os teus dados continuam seguros nesta conta.");
  await purgeVoiceDatabase(id);
  await purgeVoiceDatabase(null, true);
  stopCloudSync();
  forgetLocalAccount();
}

/** Restore the device account immediately; cloud requests still validate their own bearer token. */
export async function signedInUserId(): Promise<string | null> {
  // An owner remains until the learner explicitly chooses "Sair da conta". This avoids a
  // sales-page/auth flash while Supabase restores or refreshes its session, and works offline.
  if (typeof window !== "undefined") {
    const owner = localStorage.getItem("nanolingo:owner");
    if (owner) { activateLocalAccount(owner); return owner; }
  }
  const { data } = await supabase.auth.getSession();
  if (!data.session) return null;
  if (typeof navigator !== "undefined" && !navigator.onLine) { activateLocalAccount(data.session.user.id); return data.session.user.id; }
  const { data: u, error } = await supabase.auth.getUser();
  const id = u.user?.id ?? (error && /fetch|network/i.test(error.message) ? data.session.user.id : null);
  activateLocalAccount(id);
  return id;
}

/** Save the complete local exam before requesting a server-owned defense ticket. */
export async function saveCurrentProgress() {
 const id=localAccountId();
 if(!id || !navigator.onLine || !(await push(id,readProgress()))) throw new Error("Liga a internet para guardar o exame antes da defesa.");
}
