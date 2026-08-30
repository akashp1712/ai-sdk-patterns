import { Suspense } from "react";
import { patterns } from "@/lib/patterns";
import { PatternsClient } from "./patterns-client";

export const metadata = {
  title: "Browse AI SDK Patterns",
  description:
    "AI SDK primitives and agent-loop patterns: streaming chat, tool calling, HITL, RAG, MCP, structured output. Each pattern includes full Next.js source — copy, download, or install via CLI.",
  openGraph: {
    title: "Browse AI SDK Patterns",
    description:
      "Primitives, then the agent loop. Streaming, tools, HITL, RAG, MCP — install or compose.",
  },
};

export default function PatternsPage() {
  return (
    <Suspense>
      <PatternsClient patterns={patterns} />
    </Suspense>
  );
}
