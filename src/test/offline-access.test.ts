import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { accountKey, activateLocalAccount, forgetLocalAccount } from "@/lib/local-account";
import { loadLessonAccess } from "@/lib/lesson-access-query";
import { signedInUserId } from "@/lib/cloud-sync";
import { saveOfflinePage } from "@/lib/pwa";

const mocks = vi.hoisted(() => ({ access: vi.fn(), getSession: vi.fn(), getUser: vi.fn() }));
vi.mock("@/lib/student-controls.functions", () => ({ getLessonAccess: mocks.access }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession: mocks.getSession, getUser: mocks.getUser } } }));
const result = { temporaryExpiresAt: null, freeFrom: 0, freeTo: 59, paidPlan: "advanced", isAdmin: true, trial: null };
beforeEach(() => { forgetLocalAccount(); localStorage.clear(); vi.clearAllMocks(); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe("offline account and lessons", () => {
  it("restores the known account without waiting for an expired session refresh offline", async () => {
    activateLocalAccount("learner-a"); activateLocalAccount("learner-b");
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    expect(await signedInUserId()).toBe("learner-b");
    expect(mocks.getSession).not.toHaveBeenCalled(); expect(mocks.getUser).not.toHaveBeenCalled();
  });
  it("does not restore a signed-out device owner", async () => {
    activateLocalAccount("learner-a"); forgetLocalAccount();
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    mocks.getSession.mockResolvedValue({ data: { session: null } });
    expect(await signedInUserId()).toBeNull();
  });
  it("restores a signed-in learner immediately online without a second session check", async () => {
    activateLocalAccount("learner-a");
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    expect(await signedInUserId()).toBe("learner-a");
    expect(mocks.getSession).not.toHaveBeenCalled();
    expect(mocks.getUser).not.toHaveBeenCalled();
  });
  it("keeps the saved domain account in standalone through offline relaunches until explicit sign-out", async () => {
    Object.defineProperty(navigator, "standalone", { configurable: true, value: true });
    const online = vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    try {
      activateLocalAccount("domain-learner");
      mocks.getSession.mockRejectedValue(new Error("session refresh unavailable"));
      for (const connected of [false, true, false]) {
        online.mockReturnValue(connected);
        vi.resetModules();
        const restored = await import("@/lib/cloud-sync");
        expect(await restored.signedInUserId()).toBe("domain-learner");
      }
      expect(mocks.getSession).not.toHaveBeenCalled();
      forgetLocalAccount();
      mocks.getSession.mockResolvedValue({ data: { session: null } });
      const restored = await import("@/lib/cloud-sync");
      expect(await restored.signedInUserId()).toBeNull();
    } finally { Reflect.deleteProperty(navigator, "standalone"); }
  });
  it("keeps server-verified lesson availability across offline relaunch, without storing an admin role", async () => {
    activateLocalAccount("learner-a"); mocks.access.mockResolvedValue(result);
    const online = vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    expect(await loadLessonAccess()).toEqual(result);
    const saved = JSON.parse(localStorage.getItem(accountKey("nanolingo:offline-lessons")) ?? "{}");
    expect(saved).not.toHaveProperty("isAdmin");
    online.mockReturnValue(false);
    expect(await loadLessonAccess()).toEqual({ ...result, isAdmin: false });
    expect(mocks.access).toHaveBeenCalledTimes(1);
  });
  it("never transfers saved lesson access to another account", async () => {
    activateLocalAccount("learner-a"); mocks.access.mockResolvedValue(result);
    const online = vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    await loadLessonAccess(); activateLocalAccount("learner-b"); online.mockReturnValue(false);
    expect(await loadLessonAccess()).toEqual({ temporaryExpiresAt: null, freeFrom: null, freeTo: null, paidPlan: "free", isAdmin: false, trial: null });
  });
  it("stores actual HTML for a never-opened lesson instead of merely fetching it", async () => {
    const put = vi.fn(async () => undefined);
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<html>Lesson</html>", { headers: { "content-type": "text/html" } })));
    await saveOfflinePage({ put } as unknown as Cache, "/licao/10.6");
    expect(put).toHaveBeenCalledWith("/licao/10.6", expect.any(Response));
  });
  it("does not replace offline pages with a failed network response", async () => {
    const put = vi.fn();
    vi.stubGlobal("fetch", vi.fn(async () => new Response("offline", { status: 503 })));
    await saveOfflinePage({ put } as unknown as Cache, "/");
    expect(put).not.toHaveBeenCalled();
  });
});