# Editorial standard

Every lesson on ai-sdk-patterns.dev follows this template before publish.

## Stack (2026)

- **AI SDK v6** — `generateText`, `streamText`, `tool()` with `inputSchema`, `stopWhen: stepCountIs(n)`, `Output.object` for structured data (not `generateObject`)
- **Vercel AI Gateway** — default model routing via `provider/model` strings; `AI_GATEWAY_API_KEY` locally, OIDC on Vercel
- **Next.js 16** on Vercel Fluid Compute (Node default — streaming is not edge-only)
- **eve** — introduce when teaching durable, filesystem-shaped agents (eve.dev); not for every Route Handler lesson
- Live labs (later): AI SDK + Gateway + **Vercel Sandbox** — no Replit/StackBlitz

Fundamentals order: LLM → provider APIs → why AI SDK → `generateText` (wait) → messages → `streamText`. Do not open with streaming.

## Lesson structure

1. **Hook** — What the reader can do after this topic (beginner-readable)
2. **Lead** — One sentence that orients someone with zero AI background (optional `lead` on section)
3. **Define terms** — LLM, API, token, etc. on first use; use a **callout before prose** for the one-sentence definition
4. **Diagram** — In the section it explains, after the prose (or after callout + first paragraph). Long lessons need several figures, not one at the top.
5. **Code + walkthrough** — Numbered explanation of each block; verify against AI SDK v6 docs
6. **Trade-offs** — When not to use this; cost/latency notes
7. **Catalog / further reading** — Pattern install (later: live lab) and ai-sdk.dev

## Diagram consistency

- Use shared tokens from `components/diagrams/diagram-theme.ts` (`DIAG` sizes, `DESKTOP` width 840).
- Every figure: `DiagramFigure` + `DiagramResponsive` (desktop horizontal, mobile stacked).
- Prefer `DiagPipeline` (3 nodes), `DiagComparePanels`, `DiagVStack`, `DiagMessageStrip` — same node heights and caption style.
- Caption = bold label sentence + plain explanation under the figure (left-aligned, never uppercase tracking).
- Wire `diagramId` on the **section**, not the topic. Code-heavy sections still get a diagram when a picture clarifies the flow.
- Rule of thumb: **≥1 diagram per 4–5 min of reading** for theory chapters; every “how it moves” section gets a figure.

## Navigation

- `/learn` and track/day URLs redirect to the **first lesson** — no hub pages that require extra clicks
- Sidebar lists **every topic** with one click to jump
- Each lesson ends with a **Next lesson** card across tracks/days

## Live labs (later, Vercel-only)

Do not add Replit, StackBlitz, or CodeSandbox. When we ship runnable labs:

- **AI SDK + Chat SDK** for the lesson UI
- **AI Gateway** (`getModel()`) for provider keys
- **Vercel Sandbox** to execute untrusted student/agent code
- **Preview deployments** if the lab is a full Next app

Until then, “lab” means the installable pattern catalog, not a live playground.

## Writing rules

- Active voice, direct address ("You define the agent once")
- Long but lucid — explain the mental model before the API
- No hype words (revolutionary, game-changing)
- Verify APIs against current AI SDK v6 — grep `node_modules/ai/docs/` or ai-sdk.dev
- Run `pnpm validate` for lab-linked pattern code when patterns are updated
- Rewrite KB drafts; do not paste from knowledge.akashpanchal.com verbatim

## Quality gate (all required)

- [ ] Opens with problem, not API signature
- [ ] Beginner can read Hook + Concept and understand intent
- [ ] Uses v6 APIs (no `generateObject`, `maxSteps`, `parameters` in lesson code)
- [ ] Diagram matches prose
- [ ] Links to official ai-sdk.dev documentation
- [ ] Trade-offs section present
- [ ] Author byline on topic pages
