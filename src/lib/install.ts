import { useSyncExternalStore } from "react";

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
type InstallState = { standalone: boolean; installed: boolean; ios: boolean; available: boolean };
const initial: InstallState = { standalone: false, installed: false, ios: false, available: false };
let state = initial;
let pending: InstallPrompt | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

export function installedDisplayMode(standalone: boolean, iosStandalone = false) {
  return standalone || iosStandalone;
}

/** Lovable preview and local dev never invite installation; only the published site does. */
export function isPreviewHost(host: string, framed = false) {
  return framed || host.startsWith("id-preview--") || host.startsWith("preview--") || host.endsWith(".lovableproject.com");
}

/** Observe installation once at the root; retain the native prompt until a user tap. */
export function observeInstallation() {
  const media = window.matchMedia("(display-mode: standalone)");
  const refresh = () => {
    state = {
      standalone: installedDisplayMode(media.matches, (navigator as Navigator & { standalone?: boolean }).standalone === true) || isPreviewHost(location.hostname, window.self !== window.top),
      installed: state.installed,
      ios: /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
      available: pending !== null,
    };
    emit();
  };
  const onPrompt = (event: Event) => { event.preventDefault(); pending = event as InstallPrompt; refresh(); };
  const onInstalled = () => { pending = null; state = { ...state, installed: true, available: false }; emit(); };
  refresh();
  media.addEventListener("change", refresh);
  window.addEventListener("beforeinstallprompt", onPrompt);
  window.addEventListener("appinstalled", onInstalled);
  return () => {
    media.removeEventListener("change", refresh);
    window.removeEventListener("beforeinstallprompt", onPrompt);
    window.removeEventListener("appinstalled", onInstalled);
    pending = null; state = initial; emit();
  };
}

export function useInstallation() {
  return useSyncExternalStore((listener) => { listeners.add(listener); return () => { listeners.delete(listener); }; }, () => state, () => initial);
}

export async function promptInstallation(): Promise<"accepted" | "dismissed" | "unavailable"> {
  const prompt = pending;
  if (!prompt) return "unavailable";
  pending = null;
  state = { ...state, available: false }; emit();
  try { await prompt.prompt(); return (await prompt.userChoice).outcome; }
  catch { return "unavailable"; }
}