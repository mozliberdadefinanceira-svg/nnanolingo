import { useEffect, useState } from "react";

/** Shared official art survives loss of connection without introducing a preview service worker. */
export function useCachedMedia(url: string) {
  const [saved, setSaved] = useState<{ original: string; local: string } | null>(null);
  useEffect(() => {
    let active = true; let local: string | undefined;
    if (typeof caches === "undefined") return;
    void caches.open("mascot-media").then((cache) => cache.match(url)).then(async (response) => {
      if (!response || !active) return;
      local = URL.createObjectURL(await response.blob());
      if (active) setSaved({ original: url, local });
      else URL.revokeObjectURL(local);
    }).catch(() => undefined);
    return () => { active = false; if (local) URL.revokeObjectURL(local); };
  }, [url]);
  return saved?.original === url ? saved.local : url;
}