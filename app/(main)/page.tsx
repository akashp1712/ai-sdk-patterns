import { JsonLd } from "@/components/json-ld";
import { siteJsonLd } from "@/lib/learn-seo";
import { getTopicPath } from "@/lib/learning-navigation";
import { SITE_SHELL } from "@/lib/site";
import { cn } from "@/lib/utils";
import { HeroGrid } from "./hero-grid";
import { HeroAppExplorer, HeroStartButton } from "./hero-app-explorer";
import { Syllabus } from "@/components/learn/syllabus";

export default function HomePage() {
  const day1 = getTopicPath("fundamentals", "day-1", "what-is-llm");

  return (
    <div className="flex flex-col">
      <JsonLd data={siteJsonLd()} />

      <section className="relative">
        <HeroGrid />
        <div className="absolute inset-0 bg-linear-to-b from-background/20 via-background/80 to-background pointer-events-none" />

        <div className={cn("relative", SITE_SHELL, "pt-16 pb-12 sm:pt-24 sm:pb-16 lg:pt-28")}>
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <p className="mb-8 text-[13px] text-muted-foreground">
                The AI SDK, from first principles
              </p>

              <h1 className="text-[2.15rem] sm:text-5xl lg:text-[3.25rem] font-semibold tracking-tight leading-[1.1] mb-6 pr-1">
                Become fluent in agents.
              </h1>

              <p className="text-[17px] sm:text-lg text-muted-foreground leading-relaxed mb-10 max-w-md">
                A model predicts the next token. An agent is that model, calling your code,
                in a loop. This course walks both — in TypeScript, in a Next.js app you own.
              </p>

              <HeroStartButton href={day1} />
            </div>

            <div className="lg:col-span-7">
              <HeroAppExplorer />
            </div>
          </div>
        </div>
      </section>

      <section className={cn(SITE_SHELL, "pb-24 sm:pb-32 w-full")}>
        <p className="text-[13px] text-muted-foreground mb-3">The course</p>
        <h2 className="text-[17px] sm:text-xl font-medium tracking-tight leading-snug mb-8 max-w-xl">
          Start with the model. Then the loop. Then what it is allowed to remember.
        </h2>
        <Syllabus />
        <p className="mt-10 text-[15px] text-muted-foreground leading-relaxed max-w-lg">
          Each lesson is a chapter: the idea, then the TypeScript. Paste it into an app you own.
        </p>
      </section>
    </div>
  );
}
