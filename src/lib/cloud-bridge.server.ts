import { bridgeTarget, CLOUD_BRIDGE_BASE, CLOUD_BRIDGE_PROTOCOL, forwardToCloud, isLovableRuntime } from "./cloud-transport";
import { CLOUD_PUBLIC } from "./cloud-public";
import { applyRuntimeEnv } from "./runtime-env";

export type CloudEntry = { fetch(request: Request, env: unknown, ctx: unknown): Promise<Response> | Response };
let entryPromise: Promise<CloudEntry> | undefined;
export function nativeServerEntry(): Promise<CloudEntry> {
  return entryPromise ??= import("@tanstack/react-start/server-entry").then((m) => (m.default ?? m) as CloudEntry);
}

export function relayRequired(request: Request): boolean {
  const mode = process.env["NANOLINGO_HOSTING"];
  return mode === "cloudflare" || (mode !== "lovable" && !isLovableRuntime(new URL(request.url).hostname));
}

export async function relayCloud(request: Request): Promise<Response> {
  try { return await forwardToCloud(request, process.env["NANOLINGO_CLOUD_ORIGIN"] || CLOUD_PUBLIC.origin); }
  catch { return Response.json({ message: "Estamos a fazer uma pequena atualização. Em breve tudo voltará ao normal." }, { status: 503, headers: { "cache-control": "no-store" } }); }
}

export async function handleCloudBridge(request: Request, env: unknown, ctx: unknown): Promise<Response> {
  applyRuntimeEnv();
  if (relayRequired(request)) return new Response("Cloud endpoint unavailable on this host", { status: 404 });
  if (new URL(request.url).pathname === `${CLOUD_BRIDGE_BASE}/status` && request.method === "GET") return Response.json({ protocol: CLOUD_BRIDGE_PROTOCOL, service: "NanoLingo", transport: "rpc-and-live" }, { headers: { "cache-control": "no-store" } });
  const origins = (process.env["NANOLINGO_ALLOWED_ORIGINS"] ?? "").split(",").map((v) => v.trim()).filter(Boolean);
  const target = bridgeTarget(request, origins);
  if (target instanceof Response) return target;
  if (new URL(target.url).pathname.startsWith("/_serverFn/")) {
    const response = await (await nativeServerEntry()).fetch(target, env, ctx);
    const headers = new Headers(response.headers);
    headers.set("cache-control", "no-store");
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  }
  attachExecution(target, request, ctx);
  if (new URL(target.url).pathname === "/api/teacher-nano") return (await import("./teacher-nano-relay.server")).handleTeacherNanoRequest(target);
  return (await import("./live-relay.server")).handleLiveRequest(target);
}

export function attachExecution(target: Request, original: Request, ctx: unknown): void {
  const originalExecution = original as Request & { waitUntil?: (task: Promise<unknown>) => void };
  const execution = ctx as { waitUntil?: (task: Promise<unknown>) => void } | null;
  const waitUntil = originalExecution.waitUntil?.bind(original) ?? execution?.waitUntil?.bind(execution);
  if (waitUntil) Object.defineProperty(target, "waitUntil", { value: waitUntil, configurable: true });
}
