import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Download, Lightbulb } from "lucide-react";
import { isMastraPattern } from "@/lib/catalog";
import { patterns, getPattern } from "@/lib/patterns";
import { getPatternUseCases } from "@/lib/pattern-use-cases";
import { isGuidedLab, labGuides } from "@/lib/lab-guides";
import { PatternDetail } from "./pattern-detail";
import { PatternActionsSimple } from "@/components/patterns/pattern-actions-simple";
import { PackageManagerTabs } from "./package-manager-tabs";
import { LessonBreadcrumb } from "@/components/learn/lesson-breadcrumb";

const installNotes: Record<string, string> = {
  "durable-chat-agent": "The ZIP includes Workflow configuration. For a CLI install, wrap your Next.js config with withWorkflow from workflow/next.",
  "mcp-client": "Start the local demo server in a second terminal with pnpm mcp in the ZIP or pnpm exec tsx mcp-server.ts after a CLI install.",
  "text-to-sql": "Use Node.js 22.13+ or 24 for built-in SQLite. Keep the demo on the in-memory sample data.",
  "image-generation": "Set IMAGE_MODEL to an image-capable Gateway model ID in .env.local.",
  "web-search": "Search results are simulated unless you set TAVILY_API_KEY locally.",
};

export function generateStaticParams() {
  return patterns.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pattern = getPattern(slug);
  if (!pattern) return {};

  const title = `${pattern.title} — AI SDK Lab`;
  const description = `${pattern.description} Full Next.js source. Install via CLI or download.`;

  return {
    title: pattern.title,
    description,
    keywords: [
      ...pattern.tags,
      "AI SDK",
      "Vercel AI SDK",
      "Next.js",
      pattern.category,
    ],
    openGraph: {
      title,
      description: pattern.description,
    },
    alternates: {
      canonical: `/patterns/${pattern.id}`,
    },
  };
}

export default async function PatternPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pattern = getPattern(slug);

  if (!pattern) notFound();

  const installNote = isMastraPattern(pattern)
    ? "This server-side example includes setup instructions in the ZIP. Start with the README and the modules under src/mastra."
    : installNotes[slug];
  const guide = isGuidedLab(slug) ? labGuides[slug] : null;
  const relatedPatterns = pattern.relatedPatterns
    .map((id) => getPattern(id))
    .filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: pattern.title,
    description: pattern.description,
    author: { "@type": "Person", name: "Akash Panchal", url: "https://github.com/akashp1712" },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <LessonBreadcrumb patternId={pattern.id} />

      <div className="mb-10">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">{pattern.title}</h1>
        <p className="text-base text-muted-foreground leading-relaxed max-w-3xl">
          {pattern.description}
        </p>

        <div className="flex flex-wrap items-center gap-2 mt-5">
          {pattern.badges?.includes("popular") && (
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 uppercase tracking-wider">
              Popular
            </span>
          )}
          <Link
            href={`/patterns?category=${pattern.category}`}
            className="text-xs font-medium px-2.5 py-1 rounded-md bg-foreground/6 text-foreground hover:bg-foreground/10 transition-colors"
          >
            {pattern.category}
          </Link>
          <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-foreground/6 text-muted-foreground">
            {pattern.difficulty}
          </span>
        </div>
      </div>

      {guide && (
        <div className="mb-6 max-w-3xl space-y-3 text-sm leading-relaxed">
          <p>{guide.use}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href="#install" className="underline underline-offset-4">Install or download</a>
            <a href="#walkthrough" className="underline underline-offset-4">How it works</a>
            <Link href="/compose" className="underline underline-offset-4">Open Composer</Link>
          </div>
          <p className="text-muted-foreground">The preview uses scripted examples. Your input stays in this browser.</p>
        </div>
      )}
      <PatternDetail pattern={pattern} />

      {guide && (
        <section id="walkthrough" className="mt-10 scroll-mt-24 max-w-3xl">
          <h2 className="text-lg font-semibold">How it works</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{guide.flow}</p>
          <h3 className="mt-6 text-sm font-semibold">Try it locally</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Extract the ZIP, run <code>pnpm install</code>, set <code>AI_GATEWAY_API_KEY</code> in <code>.env.local</code> and
            run <code>pnpm dev</code>. Open localhost:3000. Live requests send chat history to the provider and may cost money.
            Use sample data and keep the app local.
          </p>
          <p className="mt-2 text-sm leading-6">{guide.try}</p>
          <h3 className="mt-6 text-sm font-semibold">What to check</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{guide.recover}</p>
        </section>
      )}

      <div className="mt-16 space-y-12">
        <section id="install" className="scroll-mt-24">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Download className="h-5 w-5" />
            Install this lab
          </h2>
          {installNote && (
            <p className="mb-4 text-sm leading-6 text-muted-foreground">{installNote}</p>
          )}
          <div className="border border-border rounded-lg p-6 space-y-6">
            <div>
              <h3 className="text-base font-medium mb-4">Option 1: shadcn CLI</h3>
              <PackageManagerTabs patternId={pattern.id} />
            </div>
            <div>
              <h3 className="text-base font-medium mb-4">Option 2: Copy or download</h3>
              <PatternActionsSimple pattern={pattern} />
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            Use cases
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {getPatternUseCases(pattern.id).slice(0, 2).map((useCase, index) => (
              <div key={index} className="border border-border rounded-lg p-6">
                <h3 className="text-base font-medium mb-3">{useCase.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{useCase.description}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {relatedPatterns.length > 0 && (
        <div className="mt-20 pt-10 border-t border-border/60">
          <h2 className="text-lg font-semibold mb-5">Related labs</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {relatedPatterns.map((rp) => (
              <Link
                key={rp!.id}
                href={`/patterns/${rp!.id}`}
                className="group flex items-center justify-between rounded-lg border border-border/60 bg-card p-5 transition-all hover:border-border hover:shadow-sm"
              >
                <div>
                  <h3 className="text-[15px] font-medium mb-1">{rp!.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-1">{rp!.description}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground/50 group-hover:text-muted-foreground transition-colors shrink-0 ml-4" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
