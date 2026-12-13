import { describe, expect, it } from 'vitest';
import { NEW_CLASSES, newLesson } from '@/lib/lessons';
import { LEVELS } from '@/lib/content';
import { exerciseActivities, examActivities } from '@/lib/assessment-content';
import { DEFAULT, applyAnswer } from '@/lib/progress';
import { curriculumReviewWords, combinationReviewWord, lessonStartReview, lessonStudyGroupSize } from '@/lib/lesson-review';
import { guidedCombos } from '@/lib/class-one-lessons';
describe('owner teaching audit rules', () => {
  it('teaches missing ordinals before using December ninth in dates', () => {
    const words = newLesson('7.4')?.spec.items.map(i => i.en.toLowerCase()) ?? [];
    expect(words).toEqual(expect.arrayContaining(['seventh','eighth','ninth','tenth','eleventh','thirteenth','fourteenth','fifteenth','sixteenth','seventeenth','eighteenth','nineteenth']));
    expect(newLesson('7.5')?.spec.items.some(i => i.en === 'December ninth')).toBe(true);
  });
  it('begins Classes 2+ with up to three due items without future or current material', () => {
    const words = LEVELS[0]?.topics.flatMap(t => t.words).slice(0, 4) ?? [];
    expect(words).toHaveLength(4);
    const p = {...DEFAULT, words: Object.fromEntries(words.map(w => [w.id, applyAnswer(undefined, false, false, '2026-12-12')]))};
    expect(lessonStartReview(p, '2.1', '2026-12-12')).toHaveLength(3);
    expect(lessonStartReview({...p,words: Object.fromEntries(words.slice(0,2).map(w=>[w.id,p.words[w.id]!]))},'2.1','2026-12-12')).toHaveLength(2);
    expect(lessonStartReview(p, '1.1', '2026-12-12')).toEqual([]);
  });
  it('resolves and reschedules full combinations, not just their component words', () => {
    const combo = guidedCombos('4.1')[0]; if (!combo) throw new Error('Missing combo');
    const word = combinationReviewWord(combo.id, combo.en); expect(word?.en).toBe(combo.en);
    const stat = applyAnswer(undefined, false, false, '2026-12-12');
    const p = {...DEFAULT, words:{[combo.id]:stat}};
    expect(curriculumReviewWords().some(w=>w.id===combo.id)).toBe(true);
    expect(lessonStartReview(p,'4.2','2026-12-12').map(w=>w.en)).toContain(combo.en);
    const correct = applyAnswer(stat,true,false,'2026-12-12'); expect(correct.due).toBe('2026-12-13');
  });
  it.each(Array.from({length:15},(_,i)=>i+2))('class %i checkpoint and all exam phases include previous-class material', n => {
    for (const part of ['meio','final'] as const) {
      const a=exerciseActivities(n,part,'mz'); expect(a.filter(x=>x.topics.some(t=>t.startsWith(`${n-1}.`)))).toHaveLength(4);
    }
    for (const phase of [1,2,3] as const) {
      const a=examActivities(n,phase,'mz'); expect(a.filter(x=>x.topics.some(t=>t.startsWith(`${n-1}.`)))).toHaveLength(4);
    }
  });
  it('single-word Class 7 vocabulary is tested, including animals across attempts', () => {
    const questions = [...exerciseActivities(7,"final","mz"), ...examActivities(7,1,"mz")];
    expect(questions.some(a => /^(dog|cat)$/i.test(a.word.en))).toBe(true);
    for(const phase of [1,2,3] as const) expect(examActivities(7,phase,'mz').filter(a=>a.topics.some(t=>t.startsWith('7.')) && a.word.en.split(/\s+/).length===1).length).toBeGreaterThanOrEqual(4);
  });
  it('Classes 4–7 have examples, pronunciation aids and connected four-turn dialogues', () => {
    for(const spec of NEW_CLASSES.filter(c=>c.n>=4&&c.n<=7)) for(const lesson of spec.lessons) {
      expect(lesson.items.every(i=>!!i.ex?.[0]&&!!i.ex?.[1]&&!!i.say?.[0]&&!!i.say?.[1]),lesson.id).toBe(true);
      expect(lesson.talk.length,lesson.id).toBeGreaterThanOrEqual(4);
      expect(lesson.talk[0]?.[0].endsWith('?'),lesson.id).toBe(true);
    }
  });
  it('lightens Classes 6/7 to three-item groups without deleting official lessons', () => {
    expect(lessonStudyGroupSize(6)).toBe(3); expect(lessonStudyGroupSize(7)).toBe(3);
    expect(newLesson('6.28')).toBeDefined(); expect(newLesson('7.39')).toBeDefined();
  });
});
