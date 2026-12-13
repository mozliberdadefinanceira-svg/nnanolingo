/** CEFR blocks shown as cards on the home screen; B1/B2 match the level exams (classes 8–12, 13–16). */
export const LEVEL_BANDS = [
  { id: "A1", cert: false, from: 1, to: 5, title: "Primeiros passos", soon: false },
  { id: "A2", cert: false, from: 6, to: 7, title: "O dia a dia", soon: false },
  { id: "B1", cert: true, from: 8, to: 12, title: "Conversa independente", soon: false },
  { id: "B2", cert: true, from: 13, to: 16, title: "Inglês para o mundo", soon: false },
  { id: "C1", cert: true, from: 17, to: 20, title: "Inglês avançado", soon: true },
  { id: "C2", cert: true, from: 21, to: 24, title: "Domínio", soon: true },
] as const;
export type LevelBand = (typeof LEVEL_BANDS)[number];
export const bandOf = (n: number): LevelBand => LEVEL_BANDS.find((b) => n >= b.from && n <= b.to) ?? LEVEL_BANDS[0];
/** C1 and C2 are still being prepared: closed to everyone except administrators. */
export const comingSoon = (n: number) => bandOf(n).soon;
