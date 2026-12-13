import { useSyncExternalStore } from "react";

/** Class 1: one remembered "open the microphone by itself" switch shared by practice, exercise and quiz. On by default. */
const KEY = "nanolingo:greetings-auto-mic";
const listeners = new Set<() => void>();
let cached: boolean | null = null;

export function greetingsAutoMic(): boolean {
  if (cached !== null) return cached;
  if (typeof localStorage === "undefined") return true;
  try { cached = localStorage.getItem(KEY) !== "off"; } catch { cached = true; }
  return cached;
}

export function setGreetingsAutoMic(on: boolean) {
  cached = on;
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* private mode */ }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

export function useGreetingsAutoMic(): [boolean, (next: boolean | ((current: boolean) => boolean)) => void] {
  const on = useSyncExternalStore(subscribe, greetingsAutoMic, () => true);
  return [on, (next) => setGreetingsAutoMic(typeof next === "function" ? next(greetingsAutoMic()) : next)];
}
