import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  flattenCurriculum,
  getAllTracks,
  getCurriculumStats,
  getFirstTopicPath,
  getTopicPath,
  upcomingTracks,
} from "@/lib/learning-navigation";
import { COURSE_TITLE } from "@/lib/site";

export function CurriculumIndex() {
  const tracks = getAllTracks();
  const { topics, minutes } = getCurriculumStats();
  const startPath = getFirstTopicPath();

  const chapters = new Map(flattenCurriculum().map(({ href }, index) => [href, index + 1]));

  return (
    <div className="max-w-[52rem]">
      <header className="mb-12 sm:mb-14 pb-10 sm:pb-12 border-b border-border/40">
        <p className="text-[14px] text-muted-foreground mb-4">Personal course notes, in public</p>
        <h1 className="text-[1.75rem] sm:text-[2rem] lg:text-[2.125rem] font-semibold tracking-tight leading-[1.25]">
          {COURSE_TITLE}
        </h1>
        <p className="mt-5 text-[16px] sm:text-[17.5px] leading-[1.75] sm:leading-[1.8] text-muted-foreground max-w-[42rem]">
          What a language model is, how you call one from Next.js, and how the agent loop works
          when your code runs in the middle. TypeScript, AI SDK v6 — every term defined on first use.
        </p>
        <p className="mt-5 text-[14px] text-muted-foreground/75">
          {topics} chapters · ~{minutes} min · AI SDK v6
        </p>
        <Link
          href={startPath}
          className="inline-flex items-center gap-2 mt-8 text-[15px] font-medium hover:underline underline-offset-4"
        >
          Start with chapter 1
          <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      <div className="space-y-14 sm:space-y-16">
        {tracks.map((track) => (
          <section key={track.id}>
            <h2 className="text-xl font-semibold tracking-tight">{track.title}</h2>
            <p className="mt-2 text-[16px] leading-[1.75] text-muted-foreground">{track.description}</p>

            <ol className="mt-6 space-y-0 divide-y divide-border/40 border-y border-border/40">
              {track.days.map((day) =>
                day.topics.map((topic) => {
                  const href = getTopicPath(track.id, day.id, topic.id);
                  return (
                    <li key={`${track.id}-${day.id}-${topic.id}`}>
                      <Link
                        href={href}
                        className="group flex gap-4 py-5 sm:py-6 hover:bg-muted/10 -mx-3 px-3 sm:-mx-4 sm:px-4 rounded-lg transition-colors"
                      >
                        <span className="font-mono text-[13px] text-muted-foreground/60 w-7 shrink-0 pt-0.5 tabular-nums">
                          {String(chapters.get(href)).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[16px] sm:text-[17px] font-medium leading-snug group-hover:underline underline-offset-4">
                            {topic.title}
                          </span>
                          <span className="mt-1.5 block text-[15px] leading-[1.7] text-muted-foreground">
                            {topic.summary}
                          </span>
                          <span className="mt-2 block text-[13px] text-muted-foreground/60">
                            Day {day.dayNumber} · ~{topic.estimatedMinutes} min
                          </span>
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground/30 group-hover:text-foreground mt-1 transition-colors" />
                      </Link>
                    </li>
                  );
                }),
              )}
            </ol>
          </section>
        ))}

        {upcomingTracks.length > 0 && (
          <section className="pt-4">
            <h2 className="text-xl font-semibold tracking-tight text-muted-foreground">Coming next</h2>
            <ul className="mt-6 space-y-5">
              {upcomingTracks.map((track) => (
                <li key={track.title} className="text-[16px] leading-[1.75]">
                  <span className="font-medium text-muted-foreground">{track.title}</span>
                  <span className="text-muted-foreground/70"> — {track.description}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
