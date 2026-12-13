import type { SkillClass } from "./spec";
import { SKILL_CLASSES_08_15 } from "./classes-08-15";
import { SKILL_CLASSES_16_24 } from "./classes-16-24";

/** Supplemental practice tracks from curriculum v6, not additional lessons or examinations. */
export const SKILL_CLASSES: SkillClass[] = [...SKILL_CLASSES_08_15, ...SKILL_CLASSES_16_24];
export const skillsForClass = (classNumber: number) =>
  SKILL_CLASSES.find((activity) => activity.classNumber === classNumber);
export const hasSkillTracks = (classNumber: number) => skillsForClass(classNumber) !== undefined;

export type { SkillClass, SkillKind } from "./spec";
