import { rejectDisabledAI } from "@/lib/hosted-ai";
import { generateText, Output } from "ai";
import { z } from "zod";
import { getModel } from "@/lib/model";

const recipeSchema = z.object({
  name: z.string().describe("The name of the recipe"),
  ingredients: z.array(
    z.object({
      name: z.string(),
      amount: z.string(),
    }),
  ),
  steps: z.array(z.string()).describe("Step-by-step cooking instructions"),
});

export async function POST(req: Request) {
  const disabled = rejectDisabledAI();
  if (disabled) return disabled;

  if (
    !process.env.AI_GATEWAY_API_KEY &&
    !process.env.ANTHROPIC_API_KEY &&
    !process.env.OPENAI_API_KEY &&
    !process.env.GOOGLE_GENERATIVE_AI_API_KEY
  ) {
    return Response.json(
      {
        error:
          "No AI provider configured. Set AI_GATEWAY_API_KEY (recommended) or a provider key in .env.local.",
      },
      { status: 503 },
    );
  }

  const { topic } = await req.json();

  const { output } = await generateText({
    model: getModel(),
    output: Output.object({ schema: recipeSchema }),
    prompt: `Generate a recipe for: ${topic}`,
  });

  return Response.json(output);
}
