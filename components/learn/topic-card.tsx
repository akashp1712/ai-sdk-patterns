import Link from "next/link";
import { cn } from "@/lib/utils";
import type { TopicBadge } from "@/lib/learning-types";
import { getTopicPath } from "@/lib/learning-navigation";

function Badge({ type }: { type: TopicBadge }) {
  const labels: Record<TopicBadge, string> = {
    theory: "Theory",
    lab: "Lab",
    practice: "Practice",
  };
  return (
    <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
      {labels[type]}
    </span>
  );
}

export function TopicCard({
  trackId,
  dayId,
  number,
  topicId,
  title,
  summary,
  badges,
  resourceCount,
  estimatedMinutes,
}: {
  trackId: string;
  dayId: string;
  number: string;
  topicId: string;
  title: string;
  summary: string;
  badges: TopicBadge[];
  resourceCount: number;
  estimatedMinutes: number;
}) {
  const href = getTopicPath(trackId, dayId, topicId);

  return (
    <Link
      href={href}
      className="group block rounded-xl border border-border/40 bg-background px-6 py-6 sm:px-8 sm:py-7 hover:border-border/80 transition-colors"
    >
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0 space-y-3">
          <p className="text-[12px] font-mono text-muted-foreground/80 tabular-nums">{number}</p>
          <h3 className="text-[17px] sm:text-lg font-semibold tracking-tight leading-snug">
            {title}
          </h3>
          <p className="text-[15px] text-muted-foreground leading-relaxed max-w-xl">{summary}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
            {badges.map((b) => <Badge key={b} type={b} />)}
            {resourceCount > 0 && (
              <span className="text-[11px] text-muted-foreground/70">
                {resourceCount} resources · {estimatedMinutes} min
              </span>
            )}
          </div>
        </div>
        <span
          className={cn(
            "text-muted-foreground/30 group-hover:text-muted-foreground transition-colors shrink-0 text-lg mt-1",
          )}
          aria-hidden
        >
          →
        </span>
      </div>
    </Link>
  );
}
