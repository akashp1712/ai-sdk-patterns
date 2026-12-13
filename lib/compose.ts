import { patternDependencies } from "./pattern-dependencies";
import { isMastraPattern } from "./catalog";
import { gatewayFile, patterns, type PatternMeta } from "./patterns";

interface ComposedFile {
  path: string;
  content: string;
}

export function composePatterns(patternIds: string[]): ComposedFile[] {
  const selected = patternIds
    .map((id) => patterns.find((p) => p.id === id))
    .filter(Boolean) as PatternMeta[];

  return projectFiles(selected);
}

export function projectFiles(selected: PatternMeta[]): ComposedFile[] {
  if (selected.length === 0) return [];
  const standalone = selected.length === 1;

  const files: ComposedFile[] = [];
  const mastra = standalone && isMastraPattern(selected[0]);
  const app = mastra ? "src/app" : "app";
  const hasWorkflow = selected.some((pattern) => pattern.id === "durable-chat-agent");

  // 1. package.json — merged deps
  files.push({
    path: "package.json",
    content: generatePackageJson(selected),
  });

  // 2. Shared model helper (AI Gateway)
  files.push({
    path: "lib/model.ts",
    content: gatewayFile.content,
  });

  // 3. Root layout
  files.push({
    path: `${app}/layout.tsx`,
    content: generateLayout(selected),
  });

  // Standalone downloads keep the original page and endpoint paths.
  if (!standalone || !selected[0].files.some((f) => f.path === "app/page.tsx")) {
    files.push({
      path: `${app}/page.tsx`,
      content: mastra ? generateModulePage(selected[0]) : generateHomePage(selected),
    });
  }

  // 5. globals.css
  files.push({
    path: `${app}/globals.css`,
    content: `@import "tailwindcss";

:root {
  --background: #ffffff;
  --foreground: #171717;
}

@media (prefers-color-scheme: dark) {
  :root {
    --background: #0a0a0a;
    --foreground: #ededed;
  }
}

body {
  color: var(--foreground);
  background: var(--background);
  font-family: Arial, Helvetica, sans-serif;
}
`,
  });

  // 6. Each pattern gets its own route group
  for (const pattern of selected) {
    const slug = pattern.id;

    for (const file of pattern.files) {
      if (file.path === "lib/model.ts") continue;
      if (standalone) {
        files.push({ path: file.path, content: file.content });
        continue;
      }
      let remappedPath = file.path;

      if (file.path === "app/page.tsx") {
        remappedPath = `app/${slug}/page.tsx`;
      } else if (file.path.startsWith("app/api/")) {
        // Namespace API routes under the pattern slug to avoid collisions
        const apiSubPath = file.path.replace("app/api/", "");
        remappedPath = `app/api/${slug}/${apiSubPath}`;
      } else if (file.path.startsWith("app/")) {
        remappedPath = `app/${slug}/${file.path.replace("app/", "")}`;
      } else if (file.path.startsWith("lib/") || file.path === "mcp-server.ts") {
        remappedPath = file.path;
      } else {
        remappedPath = `${slug}/${file.path}`;
      }

      // Fix API route references in page files so they point to the namespaced paths
      let content = file.content.replaceAll("@/app/workflows/", `@/app/${slug}/workflows/`);
      if (file.path === "app/page.tsx") {
        // Find all /api/* references and namespace them under the pattern slug
        // Handles both `api: "/api/..."` (useChat transport) and `fetch("/api/..."` patterns
        const apiPaths = pattern.files
          .filter((f) => f.path.startsWith("app/api/"))
          .map((f) => f.path.replace("app/api/", "/api/"));
        for (const apiPath of apiPaths) {
          // Replace /api/chat/route.ts → /api/chat, then remap to /api/slug/chat
          const endpoint = apiPath.replace(/\/route\.ts$/, "");
          const namespacedEndpoint = endpoint.replace("/api/", `/api/${slug}/`);
          content = content.replaceAll(endpoint, namespacedEndpoint);
        }
      }

      files.push({ path: remappedPath, content });
    }
  }

  // 7. .env.local template
  files.push({
    path: ".env.local",
    content: `# Recommended: Vercel AI Gateway (one key, all providers)
AI_GATEWAY_API_KEY=

# Model id — provider/model (legacy provider:model also works in getModel())
DEFAULT_MODEL=anthropic/claude-sonnet-4-5

${setupNotes(selected).join("\n")}
`,
  });

  files.push({ path: ".gitignore", content: ".env*\n.next/\nnode_modules/\n*.db*\n.workflow/\n" });

  // 8. README
  files.push({
    path: "README.md",
    content: generateReadme(selected),
  });

  // 9. tsconfig.json
  files.push({
    path: "tsconfig.json",
    content: JSON.stringify(
      {
        compilerOptions: {
          target: "ES2017",
          lib: ["dom", "dom.iterable", "esnext"],
          allowJs: true,
          skipLibCheck: true,
          strict: true,
          noEmit: true,
          esModuleInterop: true,
          module: "esnext",
          moduleResolution: "bundler",
          resolveJsonModule: true,
          isolatedModules: true,
          jsx: "preserve",
          incremental: true,
          plugins: [{ name: "next" }],
          paths: { "@/*": ["./*"] },
        },
        include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
        exclude: ["node_modules"],
      },
      null,
      2
    ),
  });

  // 10. postcss.config.mjs
  files.push({
    path: "postcss.config.mjs",
    content: `const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
export default config;
`,
  });

  // 11. next.config.ts
  files.push({
    path: "next.config.ts",
    content: hasWorkflow
      ? `import { withWorkflow } from "workflow/next";

export default withWorkflow({});
`
      : `import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
`,
  });

  return files;
}

function generatePackageJson(selected: PatternMeta[]): string {
  const { dependencies, devDependencies } = patternDependencies(selected);

  const name = selected.length === 1
    ? `ai-sdk-${selected[0].id}`
    : `ai-sdk-composed-${selected.map((p) => p.id.split("-")[0]).join("-")}`;

  return JSON.stringify(
    {
      name,
      version: "0.1.0",
      private: true,
      scripts: {
        dev: "next dev",
        build: "next build",
        start: "next start",
        check: "tsc --noEmit",
        ...(dependencies["@ai-sdk/mcp"] ? { mcp: "node --import tsx mcp-server.ts" } : {}),
      },
      dependencies: {
        next: "^16.1.6",
        react: "^19.2.0",
        "react-dom": "^19.2.0",
        ...dependencies,
      },
      devDependencies: {
        ...devDependencies,
        typescript: "^5.0.0",
        "@types/react": "^19.0.0",
        "@types/react-dom": "^19.0.0",
        "@types/node": "^22.0.0",
        tailwindcss: "^4.0.0",
        "@tailwindcss/postcss": "^4.0.0",
      },
    },
    null,
    2
  );
}

function generateLayout(selected: PatternMeta[]): string {
  return `import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI SDK Composed App",
  description: "Generated from AI SDK Patterns: ${selected.map((p) => p.title).join(", ")}",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}`;
}

function generateHomePage(selected: PatternMeta[]): string {
  const links = selected
    .map(
      (p) =>
        `          <a
            key="${p.id}"
            href="/${p.id}"
            className="group block rounded-lg border border-neutral-800 bg-neutral-900/50 p-6 transition-all hover:border-neutral-700 hover:bg-neutral-900"
          >
            <h2 className="text-lg font-semibold mb-2">${p.title}</h2>
            <p className="text-sm text-neutral-400">${p.description}</p>
            <span className="mt-3 inline-flex items-center text-xs text-neutral-500 group-hover:text-neutral-300">
              Open pattern →
            </span>
          </a>`
    )
    .join("\n");

  return `export default function HomePage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <div className="mb-12">
        <h1 className="text-3xl font-bold tracking-tight mb-3">
          AI SDK Composed App
        </h1>
        <p className="text-neutral-400">
          This app was generated from ${selected.length} AI SDK patterns.
          Each pattern is a working example you can customize.
        </p>
      </div>
      <div className="grid gap-4">
${links}
      </div>
      <div className="mt-12 pt-8 border-t border-neutral-800 text-xs text-neutral-500">
        <p>Generated by AI SDK Patterns — ${process.env.NEXT_PUBLIC_SITE_URL || "https://ai-sdk-patterns.dev"}</p>
      </div>
    </div>
  );
}`;
}

function generateModulePage(pattern: PatternMeta) {
  const modules = pattern.files.map(({ path }) => path);
  return `export default function Page() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-8">
      <h1 className="text-2xl font-semibold">${pattern.title}</h1>
      <p>${pattern.description}</p>
      <p>This is a server-side example. Start with the source files below and the instructions in README.md.</p>
      <ul>{${JSON.stringify(modules)}.map((path) => <li key={path}><code>{path}</code></li>)}</ul>
    </main>
  );
}`;
}

function setupNotes(patterns: PatternMeta[]) {
  const ids = new Set(patterns.map((pattern) => pattern.id));
  const notes: string[] = [];
  if (ids.has("image-generation")) notes.push("# Required for image generation", "IMAGE_MODEL=");
  if (ids.has("mastra-rag")) notes.push("# Gateway embedding model ID", "EMBEDDING_MODEL=");
  if (ids.has("mastra-memory")) notes.push("# Optional semantic recall", "EMBEDDING_MODEL=");
  if (ids.has("mastra-workflow")) notes.push("# Trusted article origin, e.g. https://example.org", "ARTICLE_ORIGIN=");
  if (ids.has("mcp-client")) notes.push("MCP_SERVER_URL=http://127.0.0.1:3001/mcp");
  if (ids.has("web-search") || ids.has("mastra-tool") || ids.has("mastra-multi-agent")) notes.push("TAVILY_API_KEY=");
  return notes;
}

function generateReadme(selected: PatternMeta[]): string {
  const patternList = selected
    .map((p) => `- **${p.title}** — ${p.description}`)
    .join("\n");

  return `# AI SDK Composed App

This application was generated by [AI SDK Patterns](${process.env.NEXT_PUBLIC_SITE_URL || "https://ai-sdk-patterns.dev"}) by composing ${selected.length} patterns.

## Included Patterns

${patternList}

## Getting Started

1. Install dependencies:
   \`\`\`bash
   pnpm install
   \`\`\`

2. Edit the included \`.env.local\` and set \`AI_GATEWAY_API_KEY\`.
   Keep this file private. Live model requests can incur charges.
   These example endpoints have no access controls. Run them locally.

3. Run the development server:
   \`\`\`bash
   pnpm dev
   \`\`\`

4. Open [http://localhost:3000](http://localhost:3000)

## Using these files

${selected.map(({ id, files }) => {
    const routes = files.filter((f) => f.path.endsWith("/route.ts"))
      .map((f) => f.path.replace(/^(src\/)?app/, "").replace(/\/route.ts$/, ""));
    const hints: Record<string, string> = {
      "mcp-client": "Run pnpm mcp in a second terminal. Use only a trusted server.",
      "durable-chat-agent": "The included Next config enables Workflow. Reloading clears the chat view. Workflow steps can retry.",
      "image-generation": "Set IMAGE_MODEL to an image-capable Gateway model ID.",
      "text-to-sql": "Uses node:sqlite on Node.js 22.13+ or 24. Query only the sample database. The row cap does not limit query time.",
      "web-search": "Without TAVILY_API_KEY the lab returns sample results.",
      "mastra-agent-basic": 'POST {"message":"Hello"} to /api/chat.',
      "mastra-human-in-loop": 'POST {"request":"Review draft"} to /api/workflow. POST {"runId":"…","resumeData":{"approved":false}} to resume.',
      "mastra-memory": 'POST {"threadId":"demo","message":"Hello"} to /api/chat. EMBEDDING_MODEL enables semantic recall.',
      "mastra-structured-output": 'POST {"text":"My name is Lee"} to /api/extract.',
      "mastra-workflow": "Set ARTICLE_ORIGIN. Import mastra from src/mastra and call getWorkflow('contentPipeline').createRun() before starting a run with inputData.url.",
      "mastra-rag": "Set EMBEDDING_MODEL. Import ragAgent and index a sample document before asking a question in the same process.",
      "mastra-observational-memory": "Import observationalAgent and pass memory.thread and memory.resource to generate. Observation uses extra model calls.",
      "mastra-multi-agent": "Set TAVILY_API_KEY for research. Import supervisor and call generate with a task.",
      "mastra-agent-guardrails": "Import guardedAgent and call generate with sample text. The example rules provide partial coverage.",
      "mastra-tool": "Import the tool modules from src/mastra/tools. The search tool requires TAVILY_API_KEY.",
    };
    const path = selected.length > 1 ? "/" + id : routes.join(", ");
    return "- " + id + " (" + (path || "server module") + ") " + (hints[id] ?? "");
  }).join("\n")}

Run \`pnpm check\` to type-check the project without making a model request.
Use a supported Node.js 22.13+ or 24 runtime. Keep sample data local. Never commit secrets or database files.
`;
}
