import { describe, expect, it } from "vitest";
import pack from "@/lib/voice-pack.json";
import greetingsPack from "@/lib/voice-pack-greetings.json";
import franciscaPack from "@/lib/voice-pack-francisca.json";

const pointers = import.meta.glob("../assets/**/*.asset.json", { eager: true, import: "default" }) as Record<string, { url: string }>;

describe("recorded lesson voice", () => {
  it("only points at audio files that belong to this project", () => {
    const own = new Set(Object.values(pointers).map((p) => p.url));
    const missing = [...new Set([...(pack as { url: string }[]), ...(greetingsPack as { url: string }[]), ...franciscaPack].map((c) => c.url))].filter((u) => !own.has(u));
    expect(missing).toEqual([]);
  });
});
