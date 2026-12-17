import { primeSpeechOnFirstTap } from "@/lib/speech";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { registerOffline } from "../lib/pwa";
import { supabase } from "@/integrations/supabase/client";
import { startCloudSync, stopCloudSync } from "../lib/cloud-sync";
import { activateLocalAccount, localAccountId, subscribeAccount } from "../lib/local-account";
import { prepareOfflineForAccount } from "../lib/offline-preparation";
import { OfflinePreparationNotice } from "@/components/OfflinePreparationNotice";
import { LaunchOfferModal } from "@/components/LaunchOfferModal";
import { prepareOfflineRecognition } from "../lib/offline-recognition";
import { lessonAccessQuery } from "../lib/lesson-access-query";
import { observeInstallation } from "../lib/install";
import { observeCampaignVisits } from "../lib/campaign-attribution";
import { useProgress } from "../lib/progress";
import { loadCurriculumVoices } from "../lib/voice-audio";
import { BACKGROUND_START_MS, offlinePreparationAllowed } from "../lib/startup-load";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "NanoLingo" },
      { name: "description", content: "Aprende inglês do zero com a tua voz." },
      { name: "theme-color", content: "#1f9d6b" },
      { property: "og:title", content: "NanoLingo" },
      { property: "og:description", content: "Aprende inglês do zero com a tua voz." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito+Sans:wght@400;600;700&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const userId = useSyncExternalStore(subscribeAccount, localAccountId, () => null);
  const router = useRouter();
  useEffect(() => { void registerOffline().catch(() => undefined); primeSpeechOnFirstTap(); return observeInstallation(); }, []);
  useEffect(() => observeCampaignVisits(), []);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const progress = useProgress();
  // Accounts older than the welcome questions have lessons but no profile: they are past onboarding too.
  const hasProfile = !!progress.profile || progress.topicsDone.length > 0;
  // The recordings catalog is large: fetch it once the first screen is up, never before it.
  useEffect(() => {
    if (!userId) return;
    const timer = setTimeout(() => void loadCurriculumVoices(), 1500);
    return () => clearTimeout(timer);
  }, [userId]);
  // Hundreds of MB of audio must not compete with sign-up or the welcome questions for a phone's connection.
  const mayPrepare = !!userId && offlinePreparationAllowed({ pathname, hasProfile });
  useEffect(() => {
    if (!userId || !mayPrepare) return;
    const download = () => {
      void prepareOfflineForAccount(userId);
      void prepareOfflineRecognition();
      // Load the lesson screen and the server-verified access result before a first offline visit.
      if (navigator.onLine) {
        void router.preloadRoute({ to: "/licao/$id", params: { id: "1.1" } }).catch(() => undefined);
        void queryClient.prefetchQuery(lessonAccessQuery(userId));
      }
    };
    const timer = setTimeout(download, BACKGROUND_START_MS);
    window.addEventListener("online", download);
    return () => { clearTimeout(timer); window.removeEventListener("online", download); };
  }, [userId, mayPrepare, router, queryClient]);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user && (event === "INITIAL_SESSION" || event === "SIGNED_IN")) {
        if (localAccountId() !== session.user.id) { queryClient.clear(); activateLocalAccount(session.user.id); }
        // Defer Cloud calls outside the auth callback's session lock.
        setTimeout(() => { if (localAccountId() === session.user.id) void startCloudSync(session.user.id); }, 0);
      }
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      if (event === "SIGNED_OUT") {
        // Token refresh can end a cloud session transiently. Keep the device account and
        // its local learning intact; the explicit settings sign-out already purges them.
        stopCloudSync(); queryClient.clear();
      }
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      {/* Home and settings only: above a full-screen lesson it pushes the microphone below the fold. On home it is one discreet line. */}
      {userId && (pathname === "/" || pathname === "/definicoes") && <div className="mx-auto max-w-md px-5 pt-3"><OfflinePreparationNotice compact={pathname === "/"} /></div>}
      {userId && <LaunchOfferModal />}
      <Outlet key={userId ?? "signed-out"} />
    </QueryClientProvider>
  );
}
