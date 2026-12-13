import { createFileRoute } from "@tanstack/react-router";
import { relayCloud, relayRequired } from "@/lib/cloud-bridge.server";

async function media(request: Request) {
  // On Lovable the platform serves the CDN before this route; never self-fetch it.
  return relayRequired(request) ? relayCloud(request) : new Response("Not found", { status: 404 });
}
export const Route = createFileRoute("/__l5e/assets-v1/$")({ server: { handlers: {
  GET: ({ request }) => media(request),
  HEAD: ({ request }) => media(request),
} } });
