import Link from "next/link";
import { ExternalLink, FlaskConical, BookOpen } from "lucide-react";
import type { CuratedResource } from "@/lib/learning-types";

export function CuratedResources({
  resources,
  compact = false,
}: {
  resources: CuratedResource[];
  compact?: boolean;
}) {
  if (resources.length === 0) return null;

  const hasLab = resources.some((r) => r.type === "lab");
  const heading = compact || !hasLab ? "Docs" : "Labs & docs";

  return (
    <section className={compact ? "mt-8" : undefined}>
      <h2 className="text-lg font-semibold tracking-tight mb-2">{heading}</h2>
      <p className="text-[15px] text-muted-foreground mb-8 max-w-lg leading-relaxed">
        {hasLab
          ? "Install a lab after the lesson, or read the official API reference."
          : "Official API reference for this chapter."}
      </p>
      <ul className="space-y-2">
        {resources.map((r) => (
          <li key={r.href}>
            {r.type === "lab" ? (
              <Link
                href={r.href}
                className="flex items-center gap-3 rounded-lg px-4 py-3.5 text-[15px] hover:bg-muted/40 transition-colors"
              >
                <FlaskConical className="h-4 w-4 text-muted-foreground/60 shrink-0" />
                <span>{r.title}</span>
              </Link>
            ) : (
              <a
                href={r.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-lg px-4 py-3.5 text-[15px] hover:bg-muted/40 transition-colors"
              >
                {r.type === "docs" ? (
                  <BookOpen className="h-4 w-4 text-muted-foreground/60 shrink-0" />
                ) : (
                  <ExternalLink className="h-4 w-4 text-muted-foreground/60 shrink-0" />
                )}
                <span className="flex-1">{r.title}</span>
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0" />
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
