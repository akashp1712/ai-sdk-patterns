import type { PatternMeta } from "./patterns";

/**
 * Homepage + default browse order. Primitives first, then the agent loop
 * and the tools that make a loop useful — not app recipes, not Mastra twins.
 */
export const FEATURED_PATTERN_IDS = [
  "streaming-chat",
  "structured-output",
  "tool-calling",
  "generative-ui",
  "multi-step-agent",
  "human-in-the-loop",
  "web-search",
  "rag-pipeline",
  "mcp-client",
  "chat-with-citations",
] as const;

export type FeaturedPatternId = (typeof FEATURED_PATTERN_IDS)[number];

export function isMastraPatternId(id: string): boolean {
  return id.startsWith("mastra-");
}

export function isMastraPattern(pattern: PatternMeta): boolean {
  return pattern.tags.includes("mastra") || isMastraPatternId(pattern.id);
}

/** Featured first (catalog order), then remaining items in original order. */
export function featuredFirst(list: PatternMeta[]): PatternMeta[] {
  const rank = new Map<string, number>(
    FEATURED_PATTERN_IDS.map((id, i) => [id, i]),
  );
  return [...list].sort((a, b) => {
    const ra = rank.get(a.id) ?? 1000;
    const rb = rank.get(b.id) ?? 1000;
    if (ra !== rb) return ra - rb;
    return 0;
  });
}

export function sdkPatterns(all: PatternMeta[]): PatternMeta[] {
  return all.filter((p) => !isMastraPattern(p));
}

export function featuredPatterns(all: PatternMeta[]): PatternMeta[] {
  const byId = new Map(all.map((p) => [p.id, p]));
  return FEATURED_PATTERN_IDS.map((id) => byId.get(id)).filter(
    (p): p is PatternMeta => p != null,
  );
}

/** Featured first, then remaining AI SDK patterns, original relative order. */
export function sortSdkCatalog(all: PatternMeta[]): PatternMeta[] {
  return featuredFirst(sdkPatterns(all));
}
