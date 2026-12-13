import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { recordedClip, lessonAudioUrls } from "@/lib/audio-catalog";
import pack from "@/lib/voice-pack-sulafat-additions.json";
import { voiceClip } from "@/lib/voice-audio";

type Row = { id: string; keys: string[]; group: string };
const plan = JSON.parse(readFileSync("docs/validation/sulafat-additions-plan.json", "utf8")) as Row[];
const review = JSON.parse(readFileSync("docs/validation/sulafat-additions-review.json", "utf8")) as { packagedGroups: string[]; pendingBatches: string[]; excluded: { id: string }[] };
const excluded = new Set(review.excluded.map(row => row.id));
const parts = (key: string) => (JSON.parse(key) as [string, string][]).map(([text, lang]) => ({ text, lang }));
const pointers = import.meta.glob("../assets/**/*.asset.json", { eager: true, import: "default" }) as Record<string, { url: string }>;
const batches = JSON.parse(readFileSync("docs/validation/sulafat-additions-batches.json", "utf8")) as { id: string; group: string; entries: { id: string }[] }[];
const pendingIds = new Set(batches.filter(batch => review.pendingBatches.includes(batch.id)).flatMap(batch => batch.entries.map(entry => entry.id)));
const recordedRows = plan.filter(row => review.packagedGroups.includes(row.group) && !excluded.has(row.id) && !pendingIds.has(row.id));

describe("Sulafat recordings for lines added after the original plans", () => {
  it("records the authorised Classes 4–7 additions", () => {
    expect(review.packagedGroups).toContain("a");
    expect(plan.filter(row => row.group === "a")).toHaveLength(2018);
  });
  it("finishes all 2,018 authorised lines without pending batches or exclusions", () => {
    expect(review.pendingBatches).toEqual([]);
    expect(review.excluded).toEqual([]);
    expect(recordedRows).toHaveLength(2018);
  });
  it("plays Sulafat for every authorised line", () => {
    const missing = recordedRows.flatMap(row => row.keys).filter(key => voiceClip(parts(key))?.voice !== "Sulafat" || !recordedClip(parts(key), true));
    expect(missing).toEqual([]);
  });
  it("keeps every new file in this project and in the offline download inventory", () => {
    const own = new Set(Object.values(pointers).map(pointer => pointer.url));
    const downloads = new Set(lessonAudioUrls());
    const urls = [...new Set((pack as { url: string }[]).map(row => row.url))];
    expect(urls.filter(url => !own.has(url) || !downloads.has(url))).toEqual([]);
  });
  it("does not generate the unapproved Classes 17–24 additions", () => {
    const keys = new Set(pack.map(row => row.key));
    const unapproved = plan.filter(row => row.group === "b").flatMap(row => row.keys);
    expect(unapproved.filter(key => keys.has(key))).toEqual([]);
  });
});
