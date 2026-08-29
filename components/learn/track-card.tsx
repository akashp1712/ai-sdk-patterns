import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { LearningTrack } from "@/lib/learning-types";

export function TrackCard({ track }: { track: LearningTrack }) {
  const totalMinutes = track.days.reduce((sum, d) => sum + d.estimatedMinutes, 0);

  return (
    <Link
      href={`/learn/${track.id}`}
      className="group block rounded-2xl border border-border/40 bg-background p-7 sm:p-8 hover:border-border/70 transition-colors"
    >
      <div className="flex items-center gap-2 mb-4 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        <span className="px-2 py-0.5 rounded-md bg-muted/60">{track.difficulty}</span>
        <span>{track.days.length} days · ~{totalMinutes} min</span>
      </div>
      <h3 className="text-xl font-semibold tracking-tight mb-3 leading-snug">{track.title}</h3>
      <p className="text-[15px] text-muted-foreground leading-relaxed mb-6">{track.description}</p>
      <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground group-hover:text-foreground transition-colors">
        Start track
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
