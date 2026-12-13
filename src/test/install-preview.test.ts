import { describe, expect, it } from "vitest";
import { isPreviewHost } from "@/lib/install";
describe("install invitation host", () => {
  it("never invites in Lovable preview", () => {
    expect(isPreviewHost("id-preview--a77985b7.lovable.app")).toBe(true);
    expect(isPreviewHost("abc.lovableproject.com")).toBe(true);
    expect(isPreviewHost("nanolingo-quest-club.lovable.app", true)).toBe(true);
  });
  it("invites on the published site", () => {
    expect(isPreviewHost("nanolingo-quest-club.lovable.app")).toBe(false);
  });
});
