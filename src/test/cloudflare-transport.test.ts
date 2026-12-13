import { describe, expect, it, vi } from "vitest";
import { bridgeTarget, canonicalCloudOrigin, cloudPath, forwardToCloud, requestOriginAllowed, CLOUD_BRIDGE_BASE, CLOUD_BRIDGE_PROTOCOL } from "@/lib/cloud-transport";
import { portableFunctionId } from "../../scripts/cloudflare-build";

const external = "https://nano.example.com";
const cloud = "https://project--example.lovable.app";
const rpcHeaders = { origin: external, authorization: "Bearer learner-token", "x-tsr-serverfn": "true", "content-type": "application/json" };
const bridgeHeaders = { ...rpcHeaders, "x-nanolingo-cloud-protocol": CLOUD_BRIDGE_PROTOCOL };
const mediaPath = "/__l5e/assets-v1/12345678-1234-1234-1234-123456789012/lesson.mp3";

describe("Cloudflare preserves the native app transport", () => {
  it("forwards exact POST bytes and bearer to the Lovable app, without cookies or identity claims", async () => {
    const send = vi.fn<typeof fetch>().mockResolvedValue(new Response("native-result", { headers: { "x-tss-serialized": "true", "set-cookie": "private=value" } }));
    const request = new Request(`${external}/_serverFn/abc?payload=encoded`, { method: "POST", headers: { ...rpcHeaders, cookie: "private=value", "x-user-role": "admin" }, body: '{"structured":"native"}' });
    const response = await forwardToCloud(request, cloud, send);
    const [url, options] = send.mock.calls[0]!;
    expect(String(url)).toBe(`${cloud}${CLOUD_BRIDGE_BASE}/rpc/abc?payload=encoded`);
    expect(new TextDecoder().decode(options?.body as ArrayBuffer)).toBe('{"structured":"native"}');
    const headers = new Headers(options?.headers);
    expect(headers.get("authorization")).toBe("Bearer learner-token");
    expect(headers.has("cookie")).toBe(false);
    expect(headers.has("x-user-role")).toBe(false);
    expect(await response.text()).toBe("native-result");
    expect(response.headers.get("x-tss-serialized")).toBe("true");
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(options?.redirect).toBe("manual");
  });
  it("preserves multipart uploads and encoded GET query parameters", async () => {
    const multipart = '--proof-boundary\r\nContent-Disposition: form-data; name="proof"; filename="proof.png"\r\nContent-Type: image/png\r\n\r\nimage-bytes\r\n--proof-boundary--\r\n';
    const post = new Request(`${external}/_serverFn/upload`, { method: "POST", headers: { origin: external, "x-tsr-serverfn": "true", "content-type": "multipart/form-data; boundary=proof-boundary" }, body: multipart });
    const expected = await post.clone().arrayBuffer();
    const send = vi.fn<typeof fetch>().mockResolvedValue(new Response("ok"));
    await forwardToCloud(post, cloud, send);
    expect(new Uint8Array(send.mock.calls[0]![1]?.body as ArrayBuffer)).toEqual(new Uint8Array(expected));
    expect(new Headers(send.mock.calls[0]![1]?.headers).get("content-type")).toContain("multipart/form-data; boundary=");
    await forwardToCloud(new Request(`${external}/_serverFn/history?payload=%7B%22a%22%3A1%7D`, { headers: { referer: `${external}/teacher-nano`, "x-tsr-serverfn": "true" } }), cloud, send);
    expect(String(send.mock.calls[1]![0])).toContain("?payload=%7B%22a%22%3A1%7D");
  });
  it("streams replies without buffering or losing native response framing", async () => {
    let controller: ReadableStreamDefaultController<Uint8Array> | undefined;
    const stream = new ReadableStream<Uint8Array>({ start(c) { controller = c; } });
    const send = vi.fn<typeof fetch>().mockResolvedValue(new Response(stream, { headers: { "content-type": "application/x-tss-framed", "x-tss-serialized": "true" } }));
    const response = await forwardToCloud(new Request(`${external}/_serverFn/abc`, { headers: rpcHeaders }), cloud, send);
    expect(response.headers.get("content-type")).toBe("application/x-tss-framed");
    controller!.enqueue(new TextEncoder().encode("part1")); controller!.close();
    expect(await response.text()).toBe("part1");
  });
  it.each(["/api/live", "/api/teacher-nano"])("forwards a %s upgrade without cloning its socket", async (path) => {
    // Node disallows constructing status 101; model the Workers response without a fake socket implementation.
    const upgrade = { status: 101, webSocket: {} } as unknown as Response;
    const send = vi.fn<typeof fetch>().mockResolvedValue(upgrade);
    expect(await forwardToCloud(new Request(external + path, { headers: { origin: external, upgrade: "websocket", "sec-websocket-key": "key" } }), cloud, send)).toBe(upgrade);
    expect(new Headers(send.mock.calls[0]![1]?.headers).get("upgrade")).toBe("websocket");
  });
  it("serves same-origin public media, including Range, without sending learner credentials", async () => {
    const send = vi.fn<typeof fetch>().mockResolvedValue(new Response("audio", { status: 206, headers: { "content-range": "bytes 0-4/100", "accept-ranges": "bytes" } }));
    const response = await forwardToCloud(new Request(external + mediaPath, { headers: { range: "bytes=0-4", authorization: "Bearer private" } }), cloud, send);
    expect(String(send.mock.calls[0]![0])).toBe(cloud + mediaPath);
    expect(new Headers(send.mock.calls[0]![1]?.headers).get("range")).toBe("bytes=0-4");
    expect(new Headers(send.mock.calls[0]![1]?.headers).has("authorization")).toBe(false);
    expect(response.status).toBe(206);
    expect(response.headers.get("content-range")).toBe("bytes 0-4/100");
  });
  it("does not replay a failed operation", async () => {
    const send = vi.fn<typeof fetch>().mockRejectedValue(new Error("disconnected"));
    await expect(forwardToCloud(new Request(`${external}/_serverFn/charge`, { method: "POST", headers: rpcHeaders, body: "paid-turn" }), cloud, send)).rejects.toThrow("disconnected");
    expect(send).toHaveBeenCalledTimes(1);
  });
});

describe("Cloud bridge authorization boundary", () => {
  it("rewrites only an allowed-origin native RPC and keeps its bearer for original handler checks", async () => {
    const request = new Request(`${cloud}${CLOUD_BRIDGE_BASE}/rpc/abc?payload=1`, { method: "POST", headers: { ...bridgeHeaders, "x-user-id": "victim", cookie: "secret" }, body: "original" });
    const target = bridgeTarget(request, [external]);
    expect(target).toBeInstanceOf(Request);
    if (!(target instanceof Request)) throw new Error("Expected native request");
    expect(target.url).toBe(`${cloud}/_serverFn/abc?payload=1`);
    expect(await target.text()).toBe("original");
    expect(target.headers.get("authorization")).toBe("Bearer learner-token");
    expect(target.headers.has("x-user-id")).toBe(false);
    expect(target.headers.has("cookie")).toBe(false);
    expect(target.headers.get("origin")).toBe(cloud);
  });
  it("requires exact origins, not wildcards, lookalike hosts or forwarded origin claims", () => {
    expect(requestOriginAllowed(new Request(external, { headers: { origin: "https://nano.example.com.evil.test", "x-forwarded-origin": external } }), [external])).toBe(false);
    const denied = bridgeTarget(new Request(`${cloud}${CLOUD_BRIDGE_BASE}/rpc/abc`, { headers: bridgeHeaders }), []);
    expect(denied).toBeInstanceOf(Response); expect((denied as Response).status).toBe(403);
  });
  it("rejects missing origin/protocol and arbitrary operation paths", () => {
    expect((bridgeTarget(new Request(`${cloud}${CLOUD_BRIDGE_BASE}/rpc/abc`), [external]) as Response).status).toBe(403);
    expect((bridgeTarget(new Request(`${cloud}${CLOUD_BRIDGE_BASE}/rpc/abc`, { headers: rpcHeaders }), [external]) as Response).status).toBe(409);
    expect((bridgeTarget(new Request(`${cloud}${CLOUD_BRIDGE_BASE}/models`, { headers: bridgeHeaders }), [external]) as Response).status).toBe(404);
    expect(cloudPath("/api/arbitrary")).toBeNull();
    expect(cloudPath("/_serverFn/abc/extra")).toBeNull();
    expect(cloudPath("/admin")).toBeNull();
  });
  it("relays signed push clicks without requiring a browser session cookie", async () => {
    const send = vi.fn<typeof fetch>().mockResolvedValue(new Response('{"ok":true}'));
    const request = new Request(`${external}/api/public/push/clicked`, { method: "POST", headers: { origin: external, "content-type": "application/json" }, body: '{"logId":"id","signature":"signed"}' });
    await forwardToCloud(request, cloud, send);
    expect(String(send.mock.calls[0]![0])).toBe(`${cloud}${CLOUD_BRIDGE_BASE}/push-clicked`);
    const bridged = bridgeTarget(new Request(`${cloud}${CLOUD_BRIDGE_BASE}/push-clicked`, { method: "POST", headers: { origin: external, "x-nanolingo-cloud-protocol": CLOUD_BRIDGE_PROTOCOL }, body: '{"logId":"id"}' }), [external]);
    expect(bridged).toBeInstanceOf(Request);
    expect((bridged as Request).url).toBe(`${cloud}/api/public/push/clicked`);
  });
  it("refuses off-app redirects and destinations before sending credentials", () => {
    expect(() => canonicalCloudOrigin("https://evil.example.com")).toThrow();
    expect(() => canonicalCloudOrigin(`${cloud}/other-path`)).toThrow();
    expect(() => canonicalCloudOrigin(`https://user:password@project--example.lovable.app`)).toThrow();
  });
  it.each(["live", "teacher-nano"])("keeps %s live tickets inside the authorized upgrade", (suffix) => {
    const target = bridgeTarget(new Request(`${cloud}${CLOUD_BRIDGE_BASE}/${suffix}`, { headers: { ...bridgeHeaders, upgrade: "websocket" } }), [external]);
    expect(target).toBeInstanceOf(Request);
    expect((target as Request).url).toBe(`${cloud}/api/${suffix}`);
  });
  it("blocks forged cross-origin requests on Cloudflare before any upstream call", async () => {
    const send = vi.fn<typeof fetch>();
    const response = await forwardToCloud(new Request(`${external}/_serverFn/abc`, { headers: { ...rpcHeaders, origin: "https://evil.test" } }), cloud, send);
    expect(response.status).toBe(403); expect(send).not.toHaveBeenCalled();
  });
  it("keeps production IDs identical across checkout roots and OS separators", () => {
    const fn = "approvePayment_createServerFn_handler";
    const id = portableFunctionId({ filename: "/dev-server/src/lib/payments.functions.ts", functionName: fn });
    expect(portableFunctionId({ filename: "/home/build/repo/src/lib/payments.functions.ts", functionName: fn })).toBe(id);
    expect(portableFunctionId({ filename: "C:\\repo\\src\\lib\\payments.functions.ts", functionName: fn })).toBe(id);
    expect(portableFunctionId({ filename: "src/lib/payments.functions.ts", functionName: "other" })).not.toBe(id);
  });
});
