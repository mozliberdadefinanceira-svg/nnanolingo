import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { ResolvedConfig } from "vite";
import type { VitePWAOptions } from "vite-plugin-pwa";
import { describe, expect, it } from "vitest";
import { pwaOutputIntegration, PWA_GLOB_IGNORES } from "../../scripts/pwa-output";

describe("Cloudflare PWA public output", () => {
  it("generates sw.js and its Workbox dependency alongside the deployed browser assets", async () => {
    const root = await mkdtemp(join(tmpdir(), "nanolingo-pwa-"));
    try {
      const publicDir = join(root, ".output/public");
      await mkdir(join(publicDir, "assets"), { recursive: true });
      await writeFile(join(publicDir, "assets/app-12345678.js"), "console.log('NanoLingo')");
      await mkdir(join(publicDir, "_worker.js/chunks"), { recursive: true });
      await writeFile(join(publicDir, "_worker.js/index.js"), "export default {}");
      await writeFile(join(publicDir, "_worker.js/chunks/server-12345678.js"), "export default {}");
      const options: Partial<VitePWAOptions> = { outDir: "dist/client" };
      await pwaOutputIntegration.configureOptions?.({ environments: { client: { build: { outDir: publicDir } } } } as unknown as ResolvedConfig, options);
      expect(options.outDir).toBe(publicDir);
      if (!options.outDir) throw new Error("Missing PWA deploy directory");
      // Run Workbox outside jsdom: it requires Node's native file: URL implementation.
      const workboxOptions = { globDirectory: options.outDir, swDest: join(options.outDir, "sw.js"), globPatterns: ["**/*.js"], globIgnores: PWA_GLOB_IGNORES, mode: "production", navigateFallback: null };
      await promisify(execFile)("node", ["--input-type=module", "-e", `import { generateSW } from 'workbox-build'; await generateSW(${JSON.stringify(workboxOptions)});`]);
      const worker = await readFile(join(publicDir, "sw.js"), "utf8");
      const dependency = worker.match(/workbox-[a-f0-9]+/)?.[0];
      expect(dependency).toBeDefined();
      expect(await readdir(publicDir)).toContain(`${dependency}.js`);
      expect(worker).toContain("assets/app-12345678.js");
      expect(worker).not.toContain("client/assets/");
      // Cloudflare answers 404 for its server worker; one such entry cancels the offline install.
      expect(worker).not.toContain("_worker.js");
    } finally { await rm(root, { recursive: true, force: true }); }
  }, 30000);
  it("keeps the TanStack client directory when no platform overrides it", async () => {
    const options: Partial<VitePWAOptions> = { outDir: "dist/client" };
    await pwaOutputIntegration.configureOptions?.({ environments: {} } as unknown as ResolvedConfig, options);
    expect(options.outDir).toBe("dist/client");
  });
});