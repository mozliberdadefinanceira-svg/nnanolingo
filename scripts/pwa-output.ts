import type { PWAIntegration } from "vite-plugin-pwa";

/** Nitro may move the browser build to .output/public on self-hosted deploys. */
export const pwaOutputIntegration: PWAIntegration = {
  configureOptions(config, options) {
    const publicDir = config.environments["client"]?.build.outDir;
    if (publicDir) options.outDir = publicDir;
  },
};

/**
 * Cloudflare builds place the server worker (`_worker.js`, a file or a folder) inside the public
 * output. Cloudflare never serves it (404), and one failed precache entry cancels the whole
 * service-worker install, so the app shell would never be saved for offline use.
 */
export const PWA_GLOB_IGNORES = ["**/node_modules/**/*", "_worker.js", "_worker.js/**", "**/_worker.js/**", "_worker.js.map"];
