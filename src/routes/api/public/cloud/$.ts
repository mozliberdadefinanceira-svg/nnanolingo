import { createFileRoute } from "@tanstack/react-router";
import { handleCloudBridge } from "@/lib/cloud-bridge.server";

export const Route = createFileRoute("/api/public/cloud/$")({
  server: { handlers: {
    GET: ({ request, context }) => handleCloudBridge(request, undefined, context),
    POST: ({ request, context }) => handleCloudBridge(request, undefined, context),
  } },
});
