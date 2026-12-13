# AI SDK Patterns

![AI SDK Patterns](public/api-sdk-patterns.png)

> 16 composable AI SDK patterns and 10 standalone Mastra examples.

**[ai-sdk-patterns.dev](https://ai-sdk-patterns.dev)**

## What is this?

A collection of AI SDK v6 learning examples — chat, agents, tool calling, RAG, workflows — that you can:

1. **Browse** — Read the code, see static previews, understand the pattern
2. **Install** — `npx shadcn add https://ai-sdk-patterns.dev/r/streaming-chat`
3. **Download** — Get a standalone project with setup instructions and a type check
4. **Compose** — Pick multiple patterns, generate one integrated app with shared routing and merged dependencies
5. **Prompt** — Copy a ready-made prompt for Claude, Cursor, or Windsurf to integrate the pattern into your project

## Patterns

The [catalogue](https://ai-sdk-patterns.dev/patterns) includes these AI SDK examples.

| Area | Patterns |
|---|---|
| Chat | Streaming Chat, Multi-Modal Chat, Chat with Citations, Reasoning Display (method summary) |
| Structured responses | Structured Output, Generative UI, Code Artifact, Image Generation |
| Tool use | Tool Calling, Multi-Step Agent, Human-in-the-Loop, MCP Client Agent |
| Data | RAG Pipeline, Web Search Agent, Text-to-SQL |
| Workflows | Durable Multi-Turn Chat Agent |

Mastra downloads demonstrate agents, tools, workflows, memory, RAG, delegation,
approval, observational memory, structured output and guardrails. Each ZIP
contains server modules, a source guide and, where applicable, an API route.
The included README explains how to run each example. Composer combines the
AI SDK patterns only.

## Install a Pattern

Each pattern is a shadcn registry item. For a Next.js App Router project, review the target paths before installing. Examples can share page and route names.

```bash
npx shadcn add https://ai-sdk-patterns.dev/r/streaming-chat
```

The registry supplies the source files and package list. The standalone ZIP
also includes project configuration. For a CLI install of Durable Chat,
wrap the Next.js config with `withWorkflow` from `workflow/next`. For MCP,
run `pnpm exec tsx mcp-server.ts` in a second terminal. Text-to-SQL uses
`node:sqlite`. Use Node.js 22.13+ or 24 for the offline checks.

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
pnpm test:labs    # Six standalone apps and the three guided labs together, using mock models
pnpm validate     # All standalone ZIPs and two Composer configurations
```

Both commands extract the generated archives, read each project's strict
TypeScript config and link only the packages listed in its manifest to
the checkout's locked dependencies. Validation checks the complete SDK
composition and a smaller Streaming Chat, Structured Output and Tool Calling
combination. It uses the actual MCP, Workflow and Mastra types.

The runtime tests exercise the guided labs, the multi-step calculator, a
simulated approval request and a query against sample SQLite data. These
checks do not cover every combination, fresh dependency resolution or live
provider responses.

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
