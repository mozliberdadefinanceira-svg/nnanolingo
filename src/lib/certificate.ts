import { z } from "zod";
import { EXAM_PARTS, LEVEL_EXAMS, PART_LABELS, isExamLevel } from "./level-exam";

const score = z.number().int().min(0).max(100);
export const certificateSchema = z.object({
  code: z.string(),
  student_name: z.string(),
  level: z.number().int(),
  issued_at: z.string(),
  scores: z.object({ listening: score, reading: score, writing: score, mediation: score, overall: score, defense: score }),
});
export type Certificate = z.infer<typeof certificateSchema>;

export const certificateLabel = (level: number) => (isExamLevel(level) ? LEVEL_EXAMS[level].label : `Classe ${level}`);
export const certificateDate = (issuedAt: string) =>
  new Date(issuedAt).toLocaleDateString("pt-PT", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
/** Every grade printed on the certificate, in the order they were earned. */
export const certificateRows = (certificate: Certificate) => [
  ...EXAM_PARTS.map((part) => ({ label: PART_LABELS[part], value: certificate.scores[part] })),
  { label: "Nota geral do exame", value: certificate.scores.overall },
  { label: "Defesa oral", value: certificate.scores.defense },
];
export const whatsappShareUrl = (certificate: Certificate, url: string) =>
  `https://wa.me/?text=${encodeURIComponent(`Conquistei o certificado NanoLingo de nível ${certificateLabel(certificate.level)}! Verifica aqui: ${url}`)}`;
