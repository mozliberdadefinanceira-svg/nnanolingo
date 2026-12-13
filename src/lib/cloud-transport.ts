/** Same-origin Cloudflare transport for this app, not a general proxy or AI API. */
export const CLOUD_BRIDGE_BASE = "/api/public/cloud";
export const CLOUD_BRIDGE_PROTOCOL = "1";
const RPC_BASE = "/_serverFn/";
const MEDIA_PATH = /^\/__l5e\/assets-v1\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[^/]+$/i;

export function cloudPath(path: string): string | null {
  if (path.startsWith(RPC_BASE) && /^[A-Za-z0-9_-]{1,2048}$/.test(path.slice(RPC_BASE.length))) return `${CLOUD_BRIDGE_BASE}/rpc/${path.slice(RPC_BASE.length)}`;
  if (path === "/api/live") return `${CLOUD_BRIDGE_BASE}/live`;
  if (path === "/api/teacher-nano") return `${CLOUD_BRIDGE_BASE}/teacher-nano`;
  if (path === "/api/public/push/clicked") return `${CLOUD_BRIDGE_BASE}/push-clicked`;
  if (MEDIA_PATH.test(path) && !decodeURIComponent(path).includes("..")) return path;
  return null;
}

export function isLovableRuntime(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname.endsWith(".lovable.app") || hostname.endsWith(".lovableproject.com") || hostname.endsWith(".lovableproject-dev.com");
}

export function canonicalCloudOrigin(value: string): string {
  const url = new URL(value);
  // Only this app's Lovable-hosted deployment may receive learners' bearer tokens.
  if (url.protocol !== "https:" || !url.hostname.endsWith(".lovable.app") || url.username || url.password || url.pathname !== "/" || url.search || url.hash) throw new Error("Invalid Lovable Cloud origin");
  return url.origin;
}

export function requestOriginAllowed(request: Request, allowed: readonly string[]): boolean {
  const origin = request.headers.get("origin");
  if (origin) return allowed.includes(origin);
  // Server-side native GETs can omit Origin, but must carry a same-origin reference.
  const referer = request.headers.get("referer");
  if (referer) { try { return allowed.includes(new URL(referer).origin); } catch { return false; } }
  return false;
}

const REQUEST_HEADERS = ["authorization", "accept", "content-type", "x-tsr-serverfn", "range", "if-none-match", "if-modified-since", "upgrade", "connection", "sec-websocket-key", "sec-websocket-version", "sec-websocket-protocol", "sec-websocket-extensions"];
export function transportHeaders(request: Request): Headers {
  const headers = new Headers();
  for (const name of REQUEST_HEADERS) { const value = request.headers.get(name); if (value) headers.set(name, value); }
  return headers;
}

export async function forwardToCloud(request: Request, cloudOrigin: string, send: typeof fetch = fetch): Promise<Response> {
  const source = new URL(request.url);
  const path = cloudPath(source.pathname);
  if (!path) return new Response("Not found", { status: 404 });
  const media = MEDIA_PATH.test(source.pathname);
  const live = path.endsWith("/live") || path.endsWith("/teacher-nano");
  const pushClick = path.endsWith("/push-clicked");
  if (!media && !requestOriginAllowed(request, [source.origin])) return new Response("Origin rejected", { status: 403 });
  if (media ? !["GET", "HEAD"].includes(request.method) : live ? request.method !== "GET" || request.headers.get("upgrade")?.toLowerCase() !== "websocket" : pushClick ? request.method !== "POST" : !["GET", "POST"].includes(request.method) || request.headers.get("x-tsr-serverfn") !== "true") return new Response("Method rejected", { status: 405 });
  const target = new URL(path + source.search, canonicalCloudOrigin(cloudOrigin));
  const headers = transportHeaders(request);
  if (media) { headers.delete("authorization"); }
  else { headers.set("origin", source.origin); headers.set("x-nanolingo-cloud-protocol", CLOUD_BRIDGE_PROTOCOL); }
  const init: RequestInit = { method: request.method, headers, redirect: "manual", signal: request.signal };
  // Keep the exact native RPC bytes, including multipart boundaries; never replay writes.
  if (request.method === "POST") init.body = await request.arrayBuffer();
  const result = await send(target, init);
  // Return the original upgraded response: cloning drops Workers' webSocket property.
  if (result.status === 101) return result;
  const responseHeaders = new Headers(result.headers);
  responseHeaders.delete("set-cookie");
  responseHeaders.delete("content-encoding");
  responseHeaders.delete("content-length");
  if (!media) responseHeaders.set("cache-control", "no-store");
  return new Response(result.body, { status: result.status, statusText: result.statusText, headers: responseHeaders });
}

export function bridgeTarget(request: Request, origins: readonly string[]): Request | Response {
  const url = new URL(request.url);
  if (!requestOriginAllowed(request, [url.origin, ...origins])) return new Response("Origin rejected", { status: 403 });
  if (request.headers.get("x-nanolingo-cloud-protocol") !== CLOUD_BRIDGE_PROTOCOL) return new Response("App update required", { status: 409 });
  const suffix = url.pathname.slice(CLOUD_BRIDGE_BASE.length);
  let path: string;
  if (/^\/rpc\/[A-Za-z0-9_-]{1,2048}$/.test(suffix)) {
    if (!["GET", "POST"].includes(request.method) || request.headers.get("x-tsr-serverfn") !== "true") return new Response("Method rejected", { status: 405 });
    path = RPC_BASE + suffix.slice("/rpc/".length);
  } else if (suffix === "/live" || suffix === "/teacher-nano") {
    if (request.method !== "GET" || request.headers.get("upgrade")?.toLowerCase() !== "websocket") return new Response("WebSocket required", { status: 426 });
    path = suffix === "/live" ? "/api/live" : "/api/teacher-nano";
  } else if (suffix === "/push-clicked") {
    if (request.method !== "POST") return new Response("Method rejected", { status: 405 });
    path = "/api/public/push/clicked";
  } else return new Response("Not found", { status: 404 });
  const headers = transportHeaders(request);
  // The external origin was checked above, not trusted from forwarded identity headers.
  // Native Start's CSRF middleware still runs, as do each function's bearer/role checks.
  headers.set("origin", url.origin);
  headers.set("sec-fetch-site", "same-origin");
  return new Request(new URL(path + url.search, url.origin), { method: request.method, headers, body: request.body, duplex: "half", signal: request.signal } as RequestInit);
}
