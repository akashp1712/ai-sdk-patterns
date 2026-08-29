import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { DayMeta, LearningTrack } from "@/lib/learning-types";
import { getDayPath } from "@/lib/learning-navigation";

export function DayNav({
  track,
  currentDay,
}: {
  track: LearningTrack;
  currentDay: DayMeta;
}) {
  const idx = track.days.findIndex((d) => d.id === currentDay.id);
  const prev = idx > 0 ? track.days[idx - 1] : null;
  const next = idx < track.days.length - 1 ? track.days[idx + 1] : null;

  return (
    <nav className="mt-14 pt-10 border-t border-border/40 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-6 text-sm">
      {prev ? (
        <Link
          href={getDayPath(track.id, prev.id)}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Day {prev.dayNumber}: {prev.title}
        </Link>
      ) : (
        <span />
      )}
      <Link
        href={`/learn/${track.id}`}
        className="text-muted-foreground hover:text-foreground transition-colors text-center"
      >
        All days
      </Link>
      {next ? (
        <Link
          href={getDayPath(track.id, next.id)}
          className="flex items-center gap-2 font-medium hover:underline underline-offset-4 sm:justify-end"
        >
          Day {next.dayNumber}: {next.title}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      ) : (
        <Link
          href="/learn"
          className="flex items-center gap-2 font-medium hover:underline underline-offset-4 sm:justify-end"
        >
          Roadmap
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </nav>
  );
}
