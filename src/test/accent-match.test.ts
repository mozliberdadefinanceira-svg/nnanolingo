import { describe, it, expect } from "vitest";
import { matchKind } from "@/lib/speech";

describe("British and American pronunciations both count", () => {
  for (const heard of ["wota", "watah", "wader", "water"]) it(`water ← ${heard}`, () => expect(matchKind([heard], ["Water"])).toBe("exact"));
  it("non-rhotic door", () => expect(matchKind(["doh"], ["Door"])).toBe("exact"));
  it("boring said as borin", () => expect(matchKind(["borin"], ["Boring"])).toBe("exact"));
  it("key word inside a phrase", () => expect(matchKind(["my house"], ["House"])).toBe("exact"));
  it("still rejects an unrelated word", () => expect(matchKind(["banana"], ["Water"])).toBe("wrong"));
});
