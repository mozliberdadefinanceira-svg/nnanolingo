import { describe, it, expect } from "vitest";
import { syllabify, threeSpeeds } from "@/lib/speech";
describe("three speeds", () => {
  it("splits phrases into words and words into syllables", () => {
    expect(syllabify("Nice to meet you")).toBe("Nice... to... meet... you");
    expect(syllabify("hello")).toBe("hel... lo");
    expect(syllabify("name")).toBe("name");
    expect(syllabify("water")).toBe("wa... ter");
    expect(syllabify("table")).toBe("ta... ble");
    expect(syllabify("wanted")).toBe("wan... ted");
  });
  it("orders syllables, stretched, natural", () => {
    expect(threeSpeeds("Hi").map((p) => p.pace)).toEqual(["syllables", "stretched", undefined]);
  });
});
