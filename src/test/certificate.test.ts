import { describe, expect, it } from "vitest";
import { certificateRows, certificateSchema, whatsappShareUrl } from "@/lib/certificate";
import { certificatePdf } from "@/lib/certificate-pdf";
const certificate = certificateSchema.parse({ code: "NL-B1-TEST12345678", student_name: "Maria Santos", level: 12, issued_at: "2026-12-10T12:00:00Z", scores: { listening: 90, reading: 100, writing: 85, mediation: 90, overall: 91, defense: 90 } });
describe("certificados de nível", () => {
  it("imprime as quatro partes, a nota geral e os 90% da defesa", () => {
    expect(certificateRows(certificate).map((r) => r.value)).toEqual([90, 100, 85, 90, 91, 90]);
  });
  it("inclui a ligação pública na partilha WhatsApp", () => {
    const url = "https://example.com/certificado/NL-B1-TEST12345678";
    expect(decodeURIComponent(whatsappShareUrl(certificate, url))).toContain(url);
  });
  it("gera um PDF verdadeiro com nome, nível e código único", async () => {
    const pdf = await certificatePdf(certificate, "https://example.com/certificado/NL-B1-TEST12345678");
    const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => reader.result instanceof ArrayBuffer ? resolve(reader.result) : reject(new Error("Not a binary PDF"));
      reader.onerror = () => reject(new Error("PDF read failed"));
      reader.readAsArrayBuffer(pdf);
    });
    const bytes = new Uint8Array(buffer);
    const text = new TextDecoder().decode(bytes);
    expect(text.slice(0, 5)).toBe("%PDF-");
    expect(text).toContain("Maria Santos");
    expect(text).toContain("NL-B1-TEST12345678");
    expect(text).toContain("90%");
  });
});
