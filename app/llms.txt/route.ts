import { patterns } from "@/lib/patterns";
import {
  featuredPatterns,
  isMastraPattern,
  sdkPatterns,
} from "@/lib/catalog";

export const dynamic = "force-static";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://ai-sdk-patterns.dev";

function patternLine(p: (typeof patterns)[number]) {
  return `- ${p.id}: ${p.description}\n  - Difficulty: ${p.difficulty}\n  - Install: npx shadcn add ${BASE_URL}/r/${p.id}\n  - Details: ${BASE_URL}/patterns/${p.id}`;
}

export async function GET() {
  const featured = featuredPatterns(patterns);
  const featuredIds = new Set(featured.map((p) => p.id));
  const moreSdk = sdkPatterns(patterns).filter((p) => !featuredIds.has(p.id));
  const mastra = patterns.filter(isMastraPattern);

  const body = `# AI SDK Patterns

> Composable full-stack patterns for the Vercel AI SDK v6. Start with primitives, then the agent loop.

## About

${sdkPatterns(patterns).length} AI SDK patterns (plus ${mastra.length} Mastra ports). Each is a complete Next.js app (API route + React UI) you can install, download, or copy.

- Website: ${BASE_URL}
- GitHub: https://github.com/akashp1712/ai-sdk-patterns
- Stack: Next.js 16, AI SDK v6, React 19, shadcn/ui, Tailwind CSS v4
- Providers: Anthropic Claude, OpenAI, Google Gemini (swap via DEFAULT_MODEL)

## Start here — agent loop

Primitives for calling a model, then tools, HITL, retrieval, and MCP.

${featured.map(patternLine).join("\n\n")}

## More AI SDK patterns

${moreSdk.map(patternLine).join("\n\n")}

## Mastra ports

Same ideas implemented with Mastra APIs. Prefer the AI SDK patterns above unless you are already on Mastra.

${mastra.map(patternLine).join("\n\n")}

## Install a pattern

\`\`\`
npx shadcn add ${BASE_URL}/r/<pattern-id>
\`\`\`

## Registry index

One JSON with every pattern's metadata and registry URL:

\`\`\`
GET ${BASE_URL}/r
\`\`\`

Per-pattern shadcn-compatible endpoint:

\`\`\`
GET ${BASE_URL}/r/<pattern-id>
\`\`\`

## Full context

Every file of every pattern inlined in one document (for LLM context):

\`\`\`
GET ${BASE_URL}/llms-full.txt
\`\`\`

## Composition Engine

Select multiple AI SDK patterns and generate an integrated Next.js app with shared routing, model helpers, and merged dependencies.

- URL: ${BASE_URL}/compose

## Learn to build agents from first principles

A TypeScript course: what a language model is, how you call one from Next.js with the AI SDK, then the agent loop and context windows. Each lesson has an HTML page and a markdown twin.

- Roadmap: ${BASE_URL}/learn
- Learn index for LLMs: ${BASE_URL}/learn/llms.txt
- Markdown twin (per lesson): ${BASE_URL}/learn/{track}/{day}/{topic}.md
- AGENTS.md: https://github.com/akashp1712/ai-sdk-patterns/blob/main/AGENTS.md
- AI catalog: ${BASE_URL}/.well-known/ai-catalog.json

## Key APIs (AI SDK v6)

- generateText, streamText (not generateObject — use generateText + Output.object)
- tool() with Zod inputSchema; stopWhen: stepCountIs(n) for agent loops
- embed / embedMany for vectors
- @ai-sdk/react: useChat, sendMessage, DefaultChatTransport
- toUIMessageStreamResponse() for Route Handlers consumed by useChat
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
