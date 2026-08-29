import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPattern } from "@/lib/patterns";

export function TryLabCta({ patternIds }: { patternIds: string[] }) {
  const patterns = patternIds.map((id) => getPattern(id)).filter(Boolean);

  if (patterns.length === 0) return null;

  return (
    <div>
      <p className="text-[14px] text-muted-foreground mb-4">Related patterns</p>
      <div className="space-y-3">
        {patterns.map((p) => (
          <Link
            key={p!.id}
            href={`/patterns/${p!.id}`}
            className="group flex items-start justify-between gap-4 rounded-lg border border-border/45 px-5 py-4 hover:bg-muted/20 transition-colors"
          >
            <div className="min-w-0">
              <p className="text-[16px] font-medium leading-snug">{p!.title}</p>
              <p className="mt-1.5 text-[15px] text-muted-foreground leading-[1.65] line-clamp-2">
                {p!.description}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground/40 group-hover:text-foreground mt-1 transition-colors" />
          </Link>
        ))}
      </div>
    </div>
  );
}
