import type { PatternMeta } from "./patterns";

// Registry installs and ZIPs must use the same SDK generations. Keep adapters
// aligned with the versions exercised by the offline catalogue check.
const versions: Record<string, string> = {
  ai: "6.0.116",
  "@ai-sdk/react": "3.0.118",
  zod: "^4.3.6",
  "lucide-react": "^0.562.0",
  "@ai-sdk/mcp": "1.0.25",
  "@modelcontextprotocol/sdk": "1.32.2",
  "@mastra/core": "1.89.0",
  "@mastra/libsql": "1.34.0",
  "@mastra/memory": "1.44.0",
  workflow: "4.8.19",
};

export function patternDependencies(selected: PatternMeta[]) {
  const dependencies: Record<string, string> = {};
  const devDependencies: Record<string, string> = {};
  for (const pattern of selected) {
    for (const { content } of pattern.files) {
      for (const [, specifier] of content.matchAll(/from\s+["']([^"']+)["']/g)) {
        const name = specifier.split("/").slice(0, specifier.startsWith("@") ? 2 : 1).join("/");
        if (Object.hasOwn(versions, name)) dependencies[name] = versions[name];
      }
    }
  }
  if (dependencies["@ai-sdk/mcp"]) devDependencies.tsx = "^4.21.0";
  return { dependencies, devDependencies };
}
