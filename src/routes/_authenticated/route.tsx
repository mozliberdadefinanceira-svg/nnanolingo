import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { signedInUserId } from "@/lib/cloud-sync";
import { loadCurriculumVoices } from "@/lib/voice-audio";
import { needsCurriculumVoices } from "@/lib/startup-load";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    if (!(await signedInUserId())) throw redirect({ to: "/auth" });
    // Lesson screens read recordings while rendering; the welcome questions and money screens open without them.
    if (needsCurriculumVoices(location.pathname)) await loadCurriculumVoices();
  },
  // A slow connection shows the name instead of an empty background.
  pendingMs: 400,
  pendingComponent: () => <main role="status" className="grid min-h-dvh place-items-center bg-background font-display text-3xl font-bold text-primary">NanoLingo</main>,
  component: () => <Outlet />,
});
