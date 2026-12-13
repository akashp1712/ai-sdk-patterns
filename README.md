# AI SDK Patterns

![AI SDK Patterns](public/api-sdk-patterns.png)

> 23+ open-source, composable AI SDK patterns. Install one or combine many into a full-stack Next.js app.

**[ai-sdk-patterns.dev](https://ai-sdk-patterns.dev)**

## What is this?

A collection of AI SDK v6 learning examples — chat, agents, tool calling, RAG, workflows — that you can:

1. **Browse** — Read the code, see static previews, understand the pattern
2. **Install** — `npx shadcn add https://ai-sdk-patterns.dev/r/streaming-chat`
3. **Download** — Get a source ZIP or a standalone Next.js lab where indicated
4. **Compose** — Pick multiple patterns, generate one integrated app with shared routing and merged dependencies
5. **Prompt** — Copy a ready-made prompt for Claude, Cursor, or Windsurf to integrate the pattern into your project

## Patterns

### Core / SDK
| Pattern | Difficulty | Description |
|---|---|---|
| Streaming Chat | Beginner | `streamText` + `useChat` for real-time token streaming |
| Structured Output | Beginner | `generateText` + `Output.object` with Zod schemas |
| Text Generation | Beginner | Basic `generateText` with form input |
| Image Generation | Intermediate | `generateImage` with base64 rendering |
| Streaming Object | Intermediate | `streamObject` with partial JSON streaming |
| Generative UI | Intermediate | Render React components from AI tool calls |
| JSON Renderer | Intermediate | Render AI-generated JSON as visual components |
| Form Generator | Intermediate | AI generates dynamic forms from descriptions |
| CSV Editor | Intermediate | AI-assisted tabular data editing |

### Chat
| Pattern | Difficulty | Description |
|---|---|---|
| Markdown Chat | Beginner | Rich markdown rendering in chat |
| Reasoning Display | Intermediate | Show AI chain-of-thought/thinking |
| Chat with Citations | Intermediate | Inline citations with source cards |
| Code Artifact | Advanced | Chat-based code generation with syntax highlighting |

### Agents
| Pattern | Difficulty | Description |
|---|---|---|
| Tool Calling | Intermediate | `tools` param + multi-step tool loop |
| Multi-Step Agent | Advanced | `stopWhen: stepCountIs(n)` + automatic tool result forwarding |
| Routing Agent | Intermediate | Route to specialized sub-agents based on input |
| Orchestrator Agent | Advanced | Parent agent delegates to child agents |
| Evaluator Optimizer | Advanced | Generate, evaluate, iterate loop |

### Tools
| Pattern | Difficulty | Description |
|---|---|---|
| Web Search | Intermediate | Third-party search APIs + source citations |
| RAG Pipeline | Advanced | Rank sample documents by word overlap and supply context |

### Workflows
| Pattern | Difficulty | Description |
|---|---|---|
| Human-in-the-Loop | Intermediate | Pause execution, get user approval |
| Sequential Workflow | Intermediate | Chain multiple AI calls in sequence |
| Parallel Workflow | Advanced | Run multiple AI calls concurrently, merge results |

## Install a Pattern

Each pattern is a shadcn-compatible registry item. Install into any existing Next.js project:

```bash
npx shadcn add https://ai-sdk-patterns.dev/r/streaming-chat
```

This installs the pattern files + all required dependencies (`ai`, `@ai-sdk/react`, `zod`, etc.) automatically.

## Compose Multiple Patterns

Visit [the Composer](https://ai-sdk-patterns.dev/compose) to:

1. Select multiple patterns
2. Preview the generated project structure
3. Download a single integrated Next.js app

The composed app includes:
- Shared routing between patterns
- Merged `package.json` with deduplicated dependencies
- Provider-agnostic `lib/model.ts` helper
- Tailwind CSS v4 + PostCSS config
- `.env.local` template + README

## Guided labs

Try [Generative UI](https://ai-sdk-patterns.dev/patterns/generative-ui),
[RAG Pipeline](https://ai-sdk-patterns.dev/patterns/rag-pipeline) or
[Tool Calling](https://ai-sdk-patterns.dev/patterns/tool-calling). Their
ZIPs include a Next.js app and a shared AI Gateway helper. Select these
three in Composer to compare them on separate pages. For a live local run,
set `AI_GATEWAY_API_KEY` and optionally `DEFAULT_MODEL` (provider/model) in
the extracted app's `.env.local`. Use a model with tool support.
Live requests may incur charges. The tests below run offline.

## Run Locally

```bash
git clone https://github.com/akashp1712/ai-sdk-patterns.git
cd ai-sdk-patterns
pnpm install
pnpm dev
```

Browsing uses prerendered pages and requires no API keys. Hosted AI routes are disabled by default.

### Scripts

```bash
pnpm dev          # Start dev server
pnpm build        # Production build
pnpm lint         # Site, components, shared code, scripts and config
pnpm exec tsc --noEmit
pnpm test:hosted  # Disabled proxy and handlers with mock credentials
pnpm test:labs    # Strict ZIP checks and mock model requests for the three guided labs and their composition
pnpm validate     # Broader catalogue diagnostic, including known legacy failures
```

The ZIP checks use the generated tsconfig and only link packages declared
in each archive to the versions installed from the repository lockfile.
They do not cover fresh dependency resolution, real providers or every lab.
The broader diagnostic checks individual templates and the original
Streaming Chat + Structured Output + Tool Calling composition. Optional
integration stubs in `scripts/pattern-type-stubs.d.ts` can mask incompatible
Mastra, MCP and SQLite APIs. Legacy templates with old message fields or
missing integrations still produce diagnostics and a nonzero exit.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **AI**: Vercel AI SDK v6
- **UI**: shadcn/ui (new-york) + Tailwind CSS v4
- **Fonts**: Geist Sans + Geist Mono
- **Code**: Shiki syntax highlighting
- **Registry**: shadcn-compatible JSON at `/r/[name]`

## Contributing

Want to add a pattern? Each pattern lives in `lib/patterns.ts` as a self-contained object with:

- `id`, `title`, `description`, `category`, `difficulty`, `tags`
- `files[]` — array of `{ path, lang, content }` with full source code
- `relatedPatterns[]` — links to related patterns

Run `pnpm validate` before submitting to ensure your pattern type-checks correctly.

## License

MIT

## Author

Built by [Akash Panchal](https://github.com/akashp1712)

## Hosting and measurement

Keep `ENABLE_AI_ROUTES` unset on the public site. Both the proxy and each
hosted POST handler return 503 unless the value is exactly `true`. The flag is
a deployment switch, not an access control. Before any public opt-in, require
authentication, per-user quotas, request size and schema checks, model and
token limits, timeouts, spending limits and redacted error monitoring. Confirm
the credential guards match the chosen Gateway authentication method first.
Downloaded apps run separately and do not inherit these guards.

The catalogue uses the normal Next.js build so redirects, markdown rewrites,
headers and disabled POST routes still work. Check the prerender manifest and
the image URLs in the rendered metadata after changes. Next can add hashes.

### What we can measure on Hobby

[Vercel Web Analytics plan limits](https://vercel.com/docs/analytics/limits-and-pricing)
exclude custom events on Hobby. Keep the existing pageviews for discovery.
No action beacons, synthetic pageviews or clipboard logging. For a small
usability study, ask volunteers to report the lab ID, action and outcome
without sharing code, keys, prompts or personal details. Tally successful
command, code and integration prompt copies separately from pattern and
composition ZIP starts. Count a local run only when someone confirms it.
A pageview alone establishes none of these outcomes.
