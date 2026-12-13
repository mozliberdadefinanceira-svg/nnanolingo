// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { describe, expect, it, vi } from "vitest";

function loadWorker() {
  const listeners = new Map<string, (event: any) => void>();
  const showNotification = vi.fn(async () => undefined);
  const navigate = vi.fn(async () => undefined);
  const focus = vi.fn(async () => undefined);
  const fetchMock = vi.fn(async () => ({ ok: true }));
  const self = {
    location: { origin: "https://nanolingo.ducma.online" },
    registration: { showNotification },
    addEventListener: (name: string, listener: (event: any) => void) => listeners.set(name, listener),
    clients: { matchAll: async () => [{ url: "https://nanolingo.ducma.online/", navigate, focus }], openWindow: vi.fn() },
  };
  vm.runInNewContext(readFileSync("public/push-sw.js", "utf8"), { self, URL, fetch: fetchMock });
  return { listeners, showNotification, navigate, focus, fetchMock };
}

describe("Web Push service worker", () => {
  it("shows the push payload with the app icon and safe destination", async () => {
    const { listeners, showNotification } = loadWorker();
    let pending: Promise<void> | undefined;
    listeners.get("push")?.({ data: { json: () => ({ title: "Hora de estudar", body: "Duas aulas", url: "/licao/1.1", logId: "log", signature: "signed", kind: "daily_goal" }) }, waitUntil: (promise: Promise<void>) => { pending = promise; } });
    await pending;
    expect(showNotification).toHaveBeenCalledWith("Hora de estudar", expect.objectContaining({ body: "Duas aulas", icon: "/icon-192.png", data: expect.objectContaining({ url: "/licao/1.1", logId: "log" }) }));
  });

  it("records a signed click, opens the lesson and focuses the existing app", async () => {
    const { listeners, navigate, focus, fetchMock } = loadWorker();
    const close = vi.fn(); let pending: Promise<void> | undefined;
    listeners.get("notificationclick")?.({ notification: { data: { url: "/planos", logId: "log", signature: "signed" }, close }, waitUntil: (promise: Promise<void>) => { pending = promise; } });
    await pending;
    expect(close).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledWith("/api/public/push/clicked", expect.objectContaining({ method: "POST" }));
    expect(navigate).toHaveBeenCalledWith("https://nanolingo.ducma.online/planos");
    expect(focus).toHaveBeenCalledOnce();
  });
});
