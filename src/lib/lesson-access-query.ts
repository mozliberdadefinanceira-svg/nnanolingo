import { queryOptions, useQuery } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { getLessonAccess } from "./student-controls.functions";
import { useNow } from "./launch-offer";
import { accountKey, localAccountId, subscribeAccount } from "./local-account";
import { trialResultSchema } from "./free-trial";
import { asPlan } from "./plans";

type Access = Awaited<ReturnType<typeof getLessonAccess>>;
const emptyAccess: Access = { temporaryExpiresAt: null, freeFrom: null, freeTo: null, paidPlan: "free", isAdmin: false, trial: null };

/** Only lesson availability persists, never an administrator role or authority to call the cloud. */
export async function loadLessonAccess(owner = localAccountId()): Promise<Access> {
  const key = accountKey("nanolingo:offline-lessons", owner);
  if (!navigator.onLine) {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
      if (owner && stored && typeof stored === "object") {
        const row = stored as Record<string, unknown>;
        return {
          temporaryExpiresAt: typeof row["temporaryExpiresAt"] === "string" ? row["temporaryExpiresAt"] : null,
          freeFrom: typeof row["freeFrom"] === "number" ? row["freeFrom"] : null,
          freeTo: typeof row["freeTo"] === "number" ? row["freeTo"] : null,
          paidPlan: asPlan(row["paidPlan"]),
          isAdmin: false,
          trial: trialResultSchema.safeParse(row["trial"]).success ? trialResultSchema.parse(row["trial"]) : null,
        };
      }
    } catch { /* No saved entitlement: the free starter lesson remains open. */ }
    return { ...emptyAccess };
  }
  const access = await getLessonAccess();
  if (owner && owner === localAccountId()) {
    const { isAdmin: _role, ...lessons } = access;
    try { localStorage.setItem(key, JSON.stringify(lessons)); } catch { /* Device storage may be full. */ }
  }
  return access;
}

/** The cache belongs to one account, so a previous learner's answer never locks or unlocks the next. */
export const lessonAccessQuery = (owner = localAccountId()) => queryOptions({
  queryKey: ["lesson-access", owner ?? "signed-out"],
  queryFn: () => loadLessonAccess(owner),
  enabled: Boolean(owner),
  networkMode: "always",
  staleTime: 0,
  refetchInterval: 30000,
});
export function useLessonAccess() {
  const owner = useSyncExternalStore(subscribeAccount, localAccountId, () => null);
  const now = useNow();
  return { ...useQuery(lessonAccessQuery(owner)), now };
}
