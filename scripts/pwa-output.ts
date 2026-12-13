import type { PWAIntegration } from "vite-plugin-pwa";

/** Nitro may move the browser build to .output/public on self-hosted deploys. */
export const pwaOutputIntegration: PWAIntegration = {
  configureOptions(config, options) {
    const publicDir = config.environments["client"]?.build.outDir;
    if (publicDir) options.outDir = publicDir;
  },
};