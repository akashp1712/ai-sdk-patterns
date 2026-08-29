import Link from "next/link";
import type { DayMeta, LearningTrack, TopicMeta } from "@/lib/learning-types";

export function LessonHeader({
  track,
  day,
  topic,
}: {
  track: LearningTrack;
  day: DayMeta;
  topic: TopicMeta;
}) {
  return (
    <header className="mb-8 sm:mb-10 pb-8 sm:pb-10 border-b border-border/35">
      <Link
        href="/learn"
        className="xl:hidden inline-flex text-[14px] text-muted-foreground hover:text-foreground mb-5 transition-colors"
      >
        ← Course index
      </Link>

      <nav className="mb-5 sm:mb-6 text-[13px] sm:text-[14px] text-muted-foreground leading-relaxed flex flex-wrap items-baseline gap-x-0">
        <Link href="/learn" className="hover:text-foreground transition-colors">
          Learn
        </Link>
        <span className="mx-1.5 text-border">/</span>
        <span>{track.title}</span>
        <span className="mx-1.5 text-border">/</span>
        <span className="text-foreground">{topic.title}</span>
      </nav>

      <h1 className="text-[1.625rem] sm:text-[2rem] lg:text-[2.125rem] font-semibold tracking-tight leading-[1.28] text-balance">
        {topic.title}
      </h1>

      <p className="mt-4 text-[16px] sm:text-[17.5px] leading-[1.75] text-muted-foreground max-w-[42rem]">
        {topic.summary}
      </p>

      <p className="mt-5 text-[14px] text-muted-foreground/75">
        Day {day.dayNumber}: {day.title}
        <span className="mx-2 text-border/80">·</span>
        ~{topic.estimatedMinutes} min read
      </p>
    </header>
  );
}
