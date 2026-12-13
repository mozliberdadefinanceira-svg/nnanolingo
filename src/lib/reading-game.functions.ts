import { createServerFn } from "@tanstack/react-start";
import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { AI_UPDATE_MESSAGE } from "./lilas";

/** Advanced reading interpretation is free: this function never reads or charges the Lilas wallet. */
export const assessReadingInterpretation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ text: z.string().min(1).max(16000), answer: z.string().trim().min(1).max(5000) }).parse(input))
  .handler(async ({ data }) => {
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6-luna",
        instructions: "You assess an advanced English learner's Portuguese interpretation of an English text. Judge main idea, evidence, inference and nuance, not word-for-word translation. Give an integer score from 1 to 10 and short encouraging Portuguese feedback. Return JSON only.",
        input: [{ role: "user", content: `TEXT:\n${data.text}\n\nSTUDENT INTERPRETATION:\n${data.answer}` }],
        text: { format: { type: "json_schema", name: "reading_interpretation", strict: true, schema: {
          type: "object", additionalProperties: false, required: ["score", "feedback"],
          properties: { score: { type: "integer", minimum: 1, maximum: 10 }, feedback: { type: "string" } },
        } } },
      });
      let output = "", completed = false;
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") output += event.delta;
        if (event.type === "response.completed") completed = event.response.status === "completed";
      }
      if (!completed) return { unavailable: true as const, message: AI_UPDATE_MESSAGE };
      const parsed = JSON.parse(output) as { score?: unknown; feedback?: unknown };
      const score = Math.max(1, Math.min(10, Math.round(Number(parsed.score) || 1)));
      return { unavailable: false as const, score, passed: score >= 7, feedback: typeof parsed.feedback === "string" ? parsed.feedback.slice(0, 800) : "Obrigado pela tua interpretação." };
    } catch (error) {
      console.error("Free reading interpretation unavailable", error instanceof GatewayError ? error.code : error instanceof Error ? error.message : error);
      return { unavailable: true as const, message: AI_UPDATE_MESSAGE };
    }
  });
