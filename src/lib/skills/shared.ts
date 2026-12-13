import { z } from "zod";

export type SkillCorrection = {
  feedback: string;
  improved: string;
  strengths: string[];
};

export type SkillWorkEntry = {
  text: string;
  updatedAt: string;
  correction?: SkillCorrection;
  form?: Record<string, string>;
};

export const correctionSchema = z.object({
  feedback: z.string().max(3000),
  improved: z.string().max(14000),
  strengths: z.array(z.string().max(300)).max(5),
});

export const writingInput = z.object({
  classNumber: z.number().int().min(8).max(24),
  task: z.string().trim().min(3).max(1200),
  text: z.string().trim().min(1).max(14000),
  minWords: z.number().int().min(0).max(1200).optional(),
  maxWords: z.number().int().min(1).max(1400).optional(),
});

export const conversationInput = z.object({
  classNumber: z.number().int().min(8).max(24),
  goal: z.string().trim().min(3).max(800),
  history: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().trim().min(1).max(1600),
  })).min(1).max(24),
});

export const mediationInput = z.object({
  classNumber: z.number().int().min(10).max(24),
  task: z.string().trim().min(3).max(1000),
  source: z.string().trim().min(1).max(7000),
  sourceLanguage: z.enum(["pt", "en"]),
  targetLanguage: z.enum(["pt", "en"]),
  text: z.string().trim().min(1).max(9000),
});

export const wordInput = z.object({
  word: z.string().trim().min(1).max(80),
  context: z.string().trim().min(1).max(900),
});
