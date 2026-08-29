import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getNextTopicRef } from "@/lib/learning-navigation";

export function ContinueLessonBar({
  trackId,
  dayId,
  topicId,
}: {
  trackId: string;
  dayId: string;
  topicId: string;
}) {
  const next = getNextTopicRef(trackId, dayId, topicId);
  if (!next) return null;

  return (
    <div className="mt-10 sm:mt-12 pt-8 sm:pt-10 border-t border-border/25">
      <p className="text-[14px] text-muted-foreground mb-3">Continue reading</p>
      <Link
        href={next.href}
        className="group block rounded-lg border border-border/50 bg-muted/20 px-5 py-5 sm:px-6 sm:py-6 hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[17px] sm:text-lg font-medium leading-snug group-hover:underline underline-offset-4">
              {next.topic.title}
            </p>
            <p className="mt-2 text-[15px] text-muted-foreground leading-[1.7] line-clamp-2">
              {next.topic.summary}
            </p>
            <p className="mt-3 text-[13px] text-muted-foreground/65">
              {next.trackTitle} · Day {next.dayNumber} · ~{next.topic.estimatedMinutes} min
            </p>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground group-hover:translate-x-0.5 transition-transform mt-0.5" />
        </div>
      </Link>
    </div>
  );
}
