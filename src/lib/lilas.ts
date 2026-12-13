import { z } from "zod";

export const AI_UPDATE_MESSAGE = "Estamos a fazer uma pequena atualização. Em breve tudo voltará ao normal.";
export const INSUFFICIENT_LILAS_MESSAGE = "Não tens Lilas suficientes para continuar. Compra Lilas para falar com o Teacher Nano.";
export const PIX_LILAS_KEY = "manotchiwassdam@gmail.com";

export type LilasCountry = "MZ" | "BR";
export type LilasMethod = "mpesa" | "emola" | "bank" | "pix";

/** One metical buys one Lila; one real buys ten. No AI is involved in this preview. */
export function calculateLilas(amount: number, country: LilasCountry) {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return Math.floor((country === "BR" ? amount * 10 : amount) + 1e-8);
}

export function minimumPurchase(country: LilasCountry) {
  return country === "BR" ? 2 : 20;
}

export function maximumPurchase(country: LilasCountry) {
  return country === "BR" ? 500 : 2000;
}

export function validPurchaseAmount(amount: number, country: LilasCountry) {
  return Number.isFinite(amount) && amount >= minimumPurchase(country) && amount <= maximumPurchase(country) && calculateLilas(amount, country) > 0;
}

export const lilasPurchaseSchema = z.object({
  country: z.enum(["MZ", "BR"]),
  method: z.enum(["mpesa", "emola", "bank", "pix"]),
  amount: z.number().positive().max(1_000_000),
  proofText: z.string().trim().max(6000).default(""),
  proofPath: z.string().trim().max(300).default(""),
}).refine((value) => value.country === "BR" ? value.method === "pix" : value.method !== "pix", "Método inválido para o país.")
  .refine((value) => validPurchaseAmount(value.amount, value.country), "O valor deve ficar entre 20 e 2.000 MT, ou entre R$ 2 e R$ 500.")
  .refine((value) => value.proofText.length > 0 || value.proofPath.length > 0, "Escreve ou anexa o comprovativo.");

/** The transcription API returns either plain text or { text }; never stringify the wrapper object. */
export function transcriptionText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (value && typeof value === "object" && "text" in value) {
    const text = (value as { text?: unknown }).text;
    return typeof text === "string" ? text.trim() : "";
  }
  return "";
}

export function lilasSupportLink(mpesaNumber: string, message: string) {
  const digits = mpesaNumber.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : undefined;
}

/** Duration from the actual MP3/WAV bytes returned by the speech model, not a word-count guess. */
export function audioDurationSeconds(bytes: Uint8Array, mime: string): number {
  if (mime.includes("wav") && bytes.length >= 44) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const byteRate = view.getUint32(28, true);
    let offset = 12;
    while (offset + 8 <= bytes.length) {
      const size = view.getUint32(offset + 4, true);
      if (String.fromCharCode(...bytes.slice(offset, offset + 4)) === "data") return size / byteRate;
      offset += 8 + size + (size % 2);
    }
  }
  let offset = 0;
  if (bytes.length >= 10 && bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
    offset = 10 + ((bytes[6] ?? 0) << 21) + ((bytes[7] ?? 0) << 14) + ((bytes[8] ?? 0) << 7) + (bytes[9] ?? 0);
  }
  let seconds = 0;
  while (offset + 4 <= bytes.length) {
    const b0 = bytes[offset] ?? 0, b1 = bytes[offset + 1] ?? 0, b2 = bytes[offset + 2] ?? 0, b3 = bytes[offset + 3] ?? 0;
    if (b0 !== 0xff || (b1 & 0xe0) !== 0xe0) { offset += 1; continue; }
    const version = (b1 >> 3) & 3, layer = (b1 >> 1) & 3, bitrateIndex = (b2 >> 4) & 15, rateIndex = (b2 >> 2) & 3;
    if (version === 1 || layer !== 1 || bitrateIndex === 0 || bitrateIndex === 15 || rateIndex === 3) { offset += 1; continue; }
    const mpeg1 = version === 3;
    const bitrates = mpeg1 ? [0,32,40,48,56,64,80,96,112,128,160,192,224,256,320] : [0,8,16,24,32,40,48,56,64,80,96,112,128,144,160];
    const baseRates = version === 3 ? [44100,48000,32000] : version === 2 ? [22050,24000,16000] : [11025,12000,8000];
    const bitrate = bitrates[bitrateIndex] ?? 0, sampleRate = baseRates[rateIndex] ?? 0;
    const samples = mpeg1 ? 1152 : 576;
    const frameLength = Math.floor((mpeg1 ? 144000 : 72000) * bitrate / sampleRate) + ((b2 >> 1) & 1);
    if (frameLength <= 4 || offset + frameLength > bytes.length) break;
    seconds += samples / sampleRate;
    offset += frameLength;
  }
  return seconds;
}
