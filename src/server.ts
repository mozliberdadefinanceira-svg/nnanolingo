import { handleLiveRequest } from "./lib/live-relay.server";
import { handleTeacherNanoRequest } from "./lib/teacher-nano-relay.server";
import { applyRuntimeEnv } from "./lib/runtime-env";
import { attachExecution, handleCloudBridge, nativeServerEntry, relayCloud, relayRequired } from "./lib/cloud-bridge.server";
import { cloudPath, CLOUD_BRIDGE_BASE } from "./lib/cloud-transport";
import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      applyRuntimeEnv();
      const path = new URL(request.url).pathname;
      if (path.startsWith(`${CLOUD_BRIDGE_BASE}/`)) return handleCloudBridge(request, env, ctx);
      // Forward before dispatch: Cloudflare never executes secret-backed handlers or AI.
      if (relayRequired(request) && (path.startsWith("/_serverFn") || cloudPath(path))) return relayCloud(request);
      attachExecution(request, request, ctx);
      if (new URL(request.url).pathname === "/api/live") return handleLiveRequest(request);
      if (new URL(request.url).pathname === "/api/teacher-nano") return handleTeacherNanoRequest(request);
      const handler = await nativeServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
