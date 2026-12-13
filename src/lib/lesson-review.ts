import { LEVELS, type Word } from './content';
import { guidedCombos } from './class-one-lessons';
import { reviewIds, type Progress } from './progress';
export function curriculumReviewWords(): Word[] {
  return LEVELS.flatMap(level => level.topics.flatMap(topic => [
    ...topic.words, ...(topic.combos ?? []),
    ...guidedCombos(topic.id).map(combo => ({ id: combo.id, en: combo.en, pt: combo.pt, alt: combo.acceptedPt, altEn: combo.acceptedEn, combo: true })),
  ]));
}
/** Words and complete combinations share the same Leitner queue, without changing quiz recovery source IDs. */
export function combinationReviewWord(questionId: string, english: string | undefined) {
  if (!questionId.startsWith('combo-') || !english) return undefined;
  return curriculumReviewWords().find(word => word.combo && (questionId === word.id || questionId.startsWith(`${word.id}-`)) && word.en === english);
}
export function lessonStartReview(p: Progress, topicId: string, day?: string): Word[] {
  const classN = Number(topicId.split('.')[0]);
  if (classN < 2) return [];
  const bank = curriculumReviewWords();
  const current = new Set(LEVELS.flatMap(l => l.topics.filter(t => t.id === topicId).flatMap(t => [...t.words, ...(t.combos ?? []), ...guidedCombos(t.id)].map(w => w.id))));
  const selected = new Set<string>();
  return reviewIds(p, day).flatMap(id => {
    const word = bank.find(w => w.id === id);
    if (!word || current.has(id) || selected.has(word.en.toLowerCase())) return [];
    selected.add(word.en.toLowerCase()); return [word];
  }).slice(0, 3);
}
/** A light lesson is divided into groups, never removes vocabulary or changes the pass mark. */
export const lessonStudyGroupSize = (classN: number) => classN === 6 || classN === 7 ? 3 : 6;
