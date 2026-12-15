// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external. Never add compression.
import { liveVoiceDev } from "./live-vite-plugin";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";
import { pwaOutputIntegration, PWA_GLOB_IGNORES } from "./scripts/pwa-output";
import { CLOUD_PUBLIC } from "./src/lib/cloud-public";
import { portableFunctionId } from "./scripts/cloudflare-build";

export default defineConfig({
  nitro: { cloudflare: { nodeCompat: true, deployConfig: true } },
  tanstackStart: {
    server: { entry: "server" },
    serverFns: { generateFunctionId: portableFunctionId },
  },
  vite: {
    define: {
      "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(CLOUD_PUBLIC.backendUrl),
      "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(CLOUD_PUBLIC.publishableKey),
      "import.meta.env.VITE_SUPABASE_PROJECT_ID": JSON.stringify(CLOUD_PUBLIC.backendId),
    },
    plugins: [
      liveVoiceDev(),
      VitePWA({
        outDir: "dist/client",
        // Use Nitro's actual public output, before its server asset manifest is built.
        integration: pwaOutputIntegration,
        registerType: "autoUpdate",
        injectRegister: null,
        manifest: false,
        filename: "sw.js",
        devOptions: { enabled: false },
        workbox: {
          globPatterns: ["**/*.{js,css,png,svg,webmanifest,woff2}"],
          // Server worker files in the public output are never served; precaching them breaks offline install.
          globIgnores: PWA_GLOB_IGNORES,
          // Keep Web Push in the existing generated worker without changing offline caching.
          importScripts: ["/push-sw.js"],
          // Lesson scripts plus the bundled Sulafat/Class 1 voice packs exceed the 2 MiB default; keep them precached for offline lessons.
          maximumFileSizeToCacheInBytes: 12 * 1024 * 1024,
          navigateFallback: null,
          // Separate boot URL keeps ordinary HTML navigations NetworkFirst (never precache-first).
          additionalManifestEntries: [{ url: "/?offline-shell=1", revision: new Date().toISOString() }],
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          runtimeCaching: [
            {
              urlPattern: ({ url }) => url.pathname.startsWith("/__l5e/assets-v1/") && url.pathname.endsWith(".mp3"),
              handler: "CacheFirst",
              options: { cacheName: "lesson-audio", cacheableResponse: { statuses: [200] }, rangeRequests: true },
            },
            {
              urlPattern: ({ url }) => url.pathname.startsWith("/__l5e/assets-v1/"),
              handler: "CacheFirst",
              options: { cacheName: "mascot-media", cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 30 } },
            },
            {
              urlPattern: ({ request, url, sameOrigin }) => sameOrigin && request.mode === "navigate" && !url.pathname.startsWith("/~oauth"),
              handler: "NetworkFirst",
              options: { networkTimeoutSeconds: 3, precacheFallback: { fallbackURL: "/?offline-shell=1" } },
            },
            {
              urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith("/assets/") && /[.-][a-zA-Z0-9_-]{8,}\.(js|css|woff2|png|svg)$/.test(url.pathname),
              handler: "CacheFirst",
              options: { cacheName: "assets", expiration: { maxEntries: 200 } },
            },
            {
              urlPattern: ({ url }) => url.origin === "https://fonts.googleapis.com" || url.origin === "https://fonts.gstatic.com",
              handler: "StaleWhileRevalidate",
              options: { cacheName: "fonts", expiration: { maxEntries: 30 } },
            },
          ],
        },
      }),
    ],
  },
});
