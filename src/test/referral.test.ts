import { describe, expect, it } from "vitest";
import { cleanCode, displayContact, inviteLink, referralFormState } from "@/lib/referral";

describe("referral rules", () => {
  it("normalises codes from links", () => expect(cleanCode(" ab12-cd34 ")).toBe("AB12CD34"));
  it("locks the link code through login and signup instead of replacing it with a saved code", () => {
    expect(referralFormState("AB12CD34", "OTHER123")).toEqual({ code: "AB12CD34", locked: true });
  });
  it("keeps the saved link invitation locked after reopening the form", () => {
    expect(referralFormState(undefined, "AB12CD34")).toEqual({ code: "AB12CD34", locked: true });
  });
  it("allows manual entry for visitors without a link invitation", () => {
    expect(referralFormState(undefined, null)).toEqual({ code: "", locked: false });
  });
  it("builds the sign-up link", () => expect(inviteLink("https://x.app", "AB12CD34")).toBe("https://x.app/?ref=AB12CD34"));
  it("shows phone invitees as phone numbers", () => expect(displayContact("258841234567@telefone.nanolingo.app", "phone")).toBe("+258841234567"));
  it("shows email invitees as email", () => expect(displayContact("a@b.com", "email")).toBe("a@b.com"));
});
