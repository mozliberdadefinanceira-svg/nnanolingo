type RecognitionPacks = {
  available?: (options: { langs: string[]; processLocally: boolean }) => Promise<string>;
  install?: (options: { langs: string[]; processLocally: boolean }) => Promise<boolean>;
};
let preparing: Promise<void> | undefined;

/** Newer browsers offer downloadable speech packs; unsupported phones retain keyboard access. */
export function prepareOfflineRecognition(): Promise<void> {
  if (typeof window === "undefined" || !navigator.onLine) return Promise.resolve();
  if (preparing) return preparing;
  const engines = window as unknown as { SpeechRecognition?: RecognitionPacks; webkitSpeechRecognition?: RecognitionPacks };
  const engine = engines.SpeechRecognition ?? engines.webkitSpeechRecognition;
  if (!engine?.available || !engine.install) return Promise.resolve();
  preparing = (async () => {
    for (const lang of ["en-US", "pt-BR", "pt-PT"]) {
      if (!navigator.onLine) break;
      try {
        const options = { langs: [lang], processLocally: true };
        const status = await engine.available?.(options);
        if (status === "downloadable" || status === "downloading") await engine.install?.(options);
      } catch { /* Device policy or unsupported language: never claim offline recognition works. */ }
    }
  })().finally(() => { preparing = undefined; });
  return preparing;
}