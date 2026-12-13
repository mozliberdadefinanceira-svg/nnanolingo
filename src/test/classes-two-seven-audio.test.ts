import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { recordedClip, lessonAudioUrls } from "@/lib/audio-catalog";
import pack from "@/lib/voice-pack-classes-2-7.json";
import { voiceClip } from "@/lib/voice-audio";
import legacy from "@/lib/voice-pack.json";
import francisca from "@/lib/voice-pack-francisca.json";

const plan = JSON.parse(readFileSync("docs/validation/sulafat-classes-two-seven-plan.json", "utf8")) as { id: string; keys: string[] }[];
const review = JSON.parse(readFileSync("docs/validation/sulafat-classes-two-seven-review.json", "utf8")) as { excluded: { id: string }[]; retaken: { id: string }[] };
const retaken = new Set(review.retaken.map(row => row.id));
const excluded = new Set(review.excluded.map(row => row.id).filter(id => !retaken.has(id)));
const keysOf = (data: unknown) => new Set(Array.isArray(data) ? (data as { key: string }[]).map(row => row.key) : Object.keys(data as object));
const shared = new Set([...keysOf(legacy), ...keysOf(francisca)]);
const parts = (key: string) => (JSON.parse(key) as [string, string][]).map(([text, lang]) => ({ text, lang }));

describe("Sulafat Classes 2–7", () => {
  it("resolves every original teaching, practice, exercise, quiz and passage line through the shared catalog", () => {
    const missing = plan.flatMap(entry => entry.keys).filter(key => !recordedClip(parts(key), true));
    expect(missing).toEqual([]);
  });
  it("includes all generated batches and reviewed retakes in the offline inventory", () => {
    const downloaded = new Set(lessonAudioUrls());
    const original = new Set(pack.filter(row => /sulafat-classes-2-7-\d{2}\.mp3$/.test(row.url)).map(row => row.url));
    expect(original.size).toBe(37);
    expect([...new Set(pack.map(row => row.url))].filter(url => !downloaded.has(url))).toEqual([]);
  });
  it("plays a Sulafat recording for every reviewed lesson line", () => {
    const missing = plan.filter(entry => !excluded.has(entry.id)).flatMap(entry => entry.keys).filter(key => !shared.has(key)).filter(key => voiceClip(parts(key))?.voice !== "Sulafat");
    expect(missing).toEqual([]);
  });
  it("re-records every line excluded after review, so whole lessons use one voice", () => {
    expect([...excluded]).toEqual([]);
  });
});
