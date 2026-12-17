import { describe, expect, it } from "vitest";
import { paymentRequestSchema, paymentSupportLink, planAllows, purchasablePlans, requiredPlan, reviewSchema } from "@/lib/plans";

describe("plan access rules", () => {
  it("only the chosen first lesson is free", () => { expect(planAllows("free", "1.1")).toBe(true); expect(planAllows("free", "1.4")).toBe(false); expect(planAllows("free", "1.5")).toBe(false); });
  it("1.5 Quem eu sou asks for Básico", () => expect(requiredPlan("1.5")).toBe("basic"));
  it("zero starts with just 1.1 free", () => {
    expect(planAllows("free", "1.2", "zero")).toBe(false);
    expect(requiredPlan("1.3", "zero")).toBe("basic");
  });
  it("some words starts in Class 1 with the first lesson free", () => {
    expect(planAllows("free", "1.1", "pouco")).toBe(true);
    expect(requiredPlan("1.6", "pouco")).toBe("basic");
  });
  it("Pintinho makes 2.1 free and asks for Básico at 2.2", () => {
    expect(planAllows("free", "2.1", "basico")).toBe(true);
    expect(requiredPlan("2.2", "basico")).toBe("basic");
  });
  it("Águia makes 4.1 free and asks for Básico at 4.2", () => {
    expect(planAllows("free", "4.1", "conversa")).toBe(true);
    expect(requiredPlan("4.2", "conversa")).toBe("basic");
  });
  it("basic opens every class", () => { expect(planAllows("basic", "4.2")).toBe(true); expect(planAllows("basic", "4.3")).toBe(true); });
  it("advanced opens 4.3 through level 10", () => { expect(planAllows("advanced", "4.3")).toBe(true); expect(planAllows("advanced", "10.1")).toBe(true); });
  it("every paid plan, including the annual Prémio, can be renewed by a new payment", () => { expect(purchasablePlans("basic")).toEqual(["basic", "advanced", "premium"]); expect(purchasablePlans("advanced")).toEqual(["basic", "advanced", "premium"]); });
  it("a request needs a transaction number or receipt", () => {
    expect(paymentRequestSchema.safeParse({ plan: "basic", country: "MZ", method: "mpesa" }).success).toBe(false);
    expect(paymentRequestSchema.safeParse({ plan: "basic", country: "MZ", method: "mpesa", reference: "ABC123" }).success).toBe(true);
    expect(paymentRequestSchema.safeParse({ plan: "basic", country: "BR", method: "mpesa", reference: "x" }).success).toBe(false);
  });
});

describe("payment review rules", () => {
  const id = "32258735-ab83-4df3-8807-ba6198e660ab";
  it("requires a reason before rejecting a receipt", () => {
    expect(reviewSchema.safeParse({ id, approve: false }).success).toBe(false);
    expect(reviewSchema.safeParse({ id, approve: false, reason: "   " }).success).toBe(false);
    expect(reviewSchema.parse({ id, approve: false, reason: "  Comprovativo duplicado ou já utilizado  " }).reason).toBe("Comprovativo duplicado ou já utilizado");
  });
  it("accepts a manual rejection reason and confirmation without a rejection reason", () => {
    expect(reviewSchema.safeParse({ id, approve: false, reason: "A transferência foi enviada para outra conta." }).success).toBe(true);
    expect(reviewSchema.safeParse({ id, approve: true }).success).toBe(true);
  });
  it("sends support requests to +258 841291074 with the rejection reason and request id", () => {
    const url = new URL(paymentSupportLink(id, "Valor ou dados divergentes"));
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/258841291074");
    expect(url.searchParams.get("text")).toContain(id);
    expect(url.searchParams.get("text")).toContain("Valor ou dados divergentes");
  });
});
