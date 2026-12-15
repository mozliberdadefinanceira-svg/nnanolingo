# Audio preparation

- Append pending Sulafat takes with `package-sulafat-finish.py`, preserving all earlier keys and checking measured boundaries; consume only the authorised plan group so resumptions do not duplicate usable takes or activate other classes.
- Keep Cloudflare server worker files (`_worker.js`) in `PWA_GLOB_IGNORES` (`pwa-output.ts`): Cloudflare answers 404 for them and one failed precache entry cancels the offline install.
