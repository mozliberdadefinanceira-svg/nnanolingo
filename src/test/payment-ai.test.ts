import { describe, expect, it } from "vitest";
import { receiptMatches, parseMoney } from "@/lib/payment-ai";

describe("AI receipt pre-approval", () => {
  it("approves when only the first name and the amount match", () => {
    expect(receiptMatches("João Silva", "JOAO MANUEL COSSA", "500,00 MT", "500").ok).toBe(true);
  });
  it("waits for the admin when the first name differs", () => {
    expect(receiptMatches("Maria Silva", "Ana Silva", "500", "500").ok).toBe(false);
  });
  it("waits for the admin when the amount differs", () => {
    expect(receiptMatches("Maria", "Maria", "300", "500").ok).toBe(false);
  });
  it("reads thousands and decimals", () => {
    expect(parseMoney("1.500,00 MT")).toBe(1500);
    expect(parseMoney("R$ 29,90")).toBe(29.9);
  });
});
