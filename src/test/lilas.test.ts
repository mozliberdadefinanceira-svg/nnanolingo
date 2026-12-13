import { describe, expect, it } from "vitest";
import { AI_UPDATE_MESSAGE, calculateLilas, minimumPurchase, maximumPurchase, lilasPurchaseSchema, transcriptionText, validPurchaseAmount } from "@/lib/lilas";

describe("Lilas rules", () => {
  it("uses 1 MT = 1 Lila and R$ 0.10 = 1 Lila", () => {
    expect(calculateLilas(20, "MZ")).toBe(20);
    expect(calculateLilas(2, "BR")).toBe(20);
    expect(calculateLilas(2.5, "BR")).toBe(25);
  });
  it("enforces the 20 MT and R$ 2 minimums", () => {
    expect(minimumPurchase("MZ")).toBe(20);
    expect(minimumPurchase("BR")).toBe(2);
    expect(validPurchaseAmount(19.99, "MZ")).toBe(false);
    expect(validPurchaseAmount(20, "MZ")).toBe(true);
    expect(validPurchaseAmount(1.99, "BR")).toBe(false);
    expect(validPurchaseAmount(2, "BR")).toBe(true);
  });
  it("caps each standalone purchase at 2,000 MT or R$ 500", () => {
    expect(maximumPurchase("MZ")).toBe(2000); expect(maximumPurchase("BR")).toBe(500);
    for (const [country, limit, method] of [["MZ", 2000, "mpesa"], ["BR", 500, "pix"]] as const) {
      expect(validPurchaseAmount(limit, country)).toBe(true); expect(validPurchaseAmount(limit + 0.01, country)).toBe(false);
      expect(lilasPurchaseSchema.safeParse({ country, method, amount: limit, proofText: "Receipt" }).success).toBe(true);
      expect(lilasPurchaseSchema.safeParse({ country, method, amount: limit + 0.01, proofText: "Receipt" }).success).toBe(false);
    }
  });
  it("reads transcription text instead of producing [object Object]", () => {
    expect(transcriptionText({ text: "My name is Ana." })).toBe("My name is Ana.");
    expect(transcriptionText("Hello teacher")).toBe("Hello teacher");
    expect(transcriptionText({})).toBe("");
  });
  it("keeps the AI outage message free of technical or credit details", () => {
    expect(AI_UPDATE_MESSAGE).toBe("Estamos a fazer uma pequena atualização. Em breve tudo voltará ao normal.");
    expect(AI_UPDATE_MESSAGE.toLowerCase()).not.toContain("crédito");
  });
});
