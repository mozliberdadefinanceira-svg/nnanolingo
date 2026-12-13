import type { SkillKind } from "./skills/spec";
import type { SkillWorkEntry } from "./skills/shared";
import { update, useProgress } from "./progress";

export type SavedSkillWork = SkillWorkEntry;

export const skillWorkKey = (classNumber: number, kind: SkillKind, activityId = "main") =>
  `${classNumber}-${kind}-${activityId}`;

export function saveSkillWork(key: string, work: SavedSkillWork) {
  update((progress) => ({
    ...progress,
    skillWork: { ...progress.skillWork, [key]: work },
  }));
}

export function useSavedSkillWork(key: string): SavedSkillWork | undefined {
  return useProgress().skillWork?.[key];
}

export const countEnglishWords = (text: string) => text.trim() ? text.trim().split(/\s+/u).length : 0;

export const cleanWord = (token: string) => token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}'’-]+$/gu, "");

export const readingWordId = (word: string) =>
  `reading-${word.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
