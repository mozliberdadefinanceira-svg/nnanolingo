import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { conversationInput, mediationInput, wordInput, writingInput } from "./skills/shared";
import { correctConversation, correctMediation, correctWriting, explainReadingWord } from "./skill-practice.server";

export const correctSkillWriting = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => writingInput.parse(input))
  .handler(async ({ data }) => correctWriting(data));

export const correctSkillConversation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => conversationInput.parse(input))
  .handler(async ({ data }) => correctConversation(data));

export const correctSkillMediation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => mediationInput.parse(input))
  .handler(async ({ data }) => correctMediation(data));

export const explainSkillWord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => wordInput.parse(input))
  .handler(async ({ data }) => explainReadingWord(data));
