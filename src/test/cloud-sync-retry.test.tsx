import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { startCloudSync, stopCloudSync, useCloudSyncStatus } from "@/lib/cloud-sync";
import { activateLocalAccount } from "@/lib/local-account";
import { DEFAULT, readProgress, replaceProgress } from "@/lib/progress";
const fake = vi.hoisted(() => ({ read: vi.fn(), write: vi.fn(), rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: fake.read }) }), upsert: fake.write }), rpc: fake.rpc } }));
vi.mock("@/lib/voice-capsules", () => ({ purgeVoiceDatabase: async () => undefined }));
function Status() { return <p>{useCloudSyncStatus().phase}</p>; }
beforeEach(() => {
  vi.useFakeTimers(); localStorage.clear(); activateLocalAccount("sync-learner"); replaceProgress({ ...DEFAULT, xp: 20 });
  fake.read.mockReset().mockResolvedValue({ data: { data: { ...DEFAULT, xp: 40, topicsDone: ["1.1"] } }, error: null });
  fake.write.mockReset().mockResolvedValue({ error: null }); fake.rpc.mockReset().mockResolvedValue({ data: [], error: null });
});
afterEach(() => { cleanup(); stopCloudSync(); vi.restoreAllMocks(); vi.useRealTimers(); });
describe("account-bound cloud sync recovery", () => {
  it("keeps offline changes and merges cloud progress before the first reconnect write", async () => {
    let online = false; vi.spyOn(navigator, "onLine", "get").mockImplementation(() => online);
    render(<Status />); await act(() => startCloudSync("sync-learner"));
    expect(fake.write).not.toHaveBeenCalled(); expect(screen.getByText("waiting")).toBeDefined();
    act(() => replaceProgress({ ...readProgress(), xp: 60 })); online = true;
    await act(async () => { window.dispatchEvent(new Event("online")); await vi.advanceTimersByTimeAsync(0); });
    expect(fake.write).toHaveBeenCalledWith(expect.objectContaining({ user_id: "sync-learner", data: expect.objectContaining({ xp: 60, topicsDone: ["1.1"] }) }));
    expect(screen.getByText("saved")).toBeDefined();
  });
  it("never overwrites cloud data after a failed initial read", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    fake.read.mockResolvedValueOnce({ data: null, error: { message: "network" } });
    await startCloudSync("sync-learner"); expect(fake.write).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(15000);
    expect(fake.write).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ topicsDone: ["1.1"] }) }));
  });
  it("does not report saved after a failed write and retries without losing local learning", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    fake.write.mockResolvedValueOnce({ error: { message: "network" } }); render(<Status />);
    await act(() => startCloudSync("sync-learner")); expect(screen.getByText("waiting")).toBeDefined();
    await act(async () => { await vi.advanceTimersByTimeAsync(15000); });
    expect(fake.write).toHaveBeenCalledTimes(2); expect(readProgress().topicsDone).toContain("1.1"); expect(screen.getByText("saved")).toBeDefined();
  });
});
