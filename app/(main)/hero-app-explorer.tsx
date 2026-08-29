"use client";

import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { CodeViewer } from "@/components/patterns/code-viewer";
import { ShimmerButton } from "@/components/ui/shimmer-button";

const MODEL = `import type { LanguageModel } from "ai";

export function getModel(id?: string): LanguageModel {
  const raw = id ?? process.env.DEFAULT_MODEL ?? "anthropic/claude-sonnet-4-5";
  const gatewayId = raw.includes("/") ? raw : raw.replace(":", "/");
  return gatewayId as LanguageModel;
}`;

const TOOLS = `import { tool } from "ai";
import { z } from "zod";

export const getWeather = tool({
  description: "Get current weather for a city",
  inputSchema: z.object({
    city: z.string().describe("City name"),
  }),
  execute: async ({ city }) => ({
    city,
    tempC: 18,
    condition: "clear",
  }),
});`;

const ROUTE = `import { streamText, stepCountIs } from "ai";
import { getModel } from "@/lib/model";
import { getWeather } from "@/lib/tools";

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    model: getModel(),
    messages,
    tools: { getWeather },
    stopWhen: stepCountIs(5),
  });

  return result.toUIMessageStreamResponse();
}`;

const CHAT = `"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

export function AgentChat() {
  const { messages, sendMessage, isLoading } = useChat({
    transport: new DefaultChatTransport({ api: "/api/agent" }),
  });

  return (
    <button
      type="button"
      disabled={isLoading}
      onClick={() => sendMessage({ text: "Weather in Berlin?" })}
    >
      Ask the agent
    </button>
  );
}`;

const files = [
  {
    path: "lib/model.ts",
    content: MODEL,
    lang: "typescript" as const,
    note: "Lesson pattern: one Gateway model id in your app. Not our runtime — yours.",
  },
  {
    path: "lib/tools.ts",
    content: TOOLS,
    lang: "typescript" as const,
    note: "How tools are defined in AI SDK v6. You implement execute; the model only reads the schema.",
  },
  {
    path: "app/api/agent/route.ts",
    content: ROUTE,
    lang: "typescript" as const,
    note: "The agent loop in a Route Handler — the pattern every lesson builds toward.",
  },
  {
    path: "components/agent-chat.tsx",
    content: CHAT,
    lang: "tsx" as const,
    note: "Client hook from @ai-sdk/react. Points at your API route, not a hosted playground.",
  },
];

export function HeroStartButton({ href }: { href: string }) {
  const router = useRouter();

  return (
    <ShimmerButton
      className="shadow-2xl"
      background="var(--foreground)"
      shimmerColor="var(--background)"
      onClick={() => router.push(href)}
    >
      <span className="inline-flex items-center gap-2 text-sm font-medium text-background">
        Open the first lesson
        <ArrowRight className="h-4 w-4" />
      </span>
    </ShimmerButton>
  );
}

export function HeroAppExplorer() {
  return (
    <div>
      <p className="text-[13px] text-muted-foreground mb-3">
        The loop this course is building toward
      </p>
      <CodeViewer files={files} />
    </div>
  );
}
