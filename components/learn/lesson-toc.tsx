"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function LessonToc({
  sections,
}: {
  sections: { id: string; title: string }[];
}) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");

  useEffect(() => {
    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: 0 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [sections]);

  if (sections.length < 2) return null;

  return (
    <nav aria-label="On this page" className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto">
      <p className="text-[13px] font-medium text-foreground mb-4">On this page</p>
      <ul className="space-y-1 border-l border-border/50">
        {sections.map((section) => {
          const active = activeId === section.id;
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className={cn(
                  "block py-1.5 pl-3.5 -ml-px text-[13px] leading-snug border-l-2 transition-colors",
                  active
                    ? "border-foreground text-foreground font-semibold"
                    : "border-transparent text-foreground/65 font-medium hover:text-foreground hover:border-border",
                )}
              >
                {section.title}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function LessonTocMobile({
  sections,
}: {
  sections: { id: string; title: string }[];
}) {
  if (sections.length < 2) return null;

  return (
    <details className="xl:hidden mb-8">
      <summary className="cursor-pointer py-2 text-[14px] text-muted-foreground hover:text-foreground transition-colors border-b border-border/30">
        On this page
      </summary>
      <ul className="mt-3 mb-1 space-y-2.5">
        {sections.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              className="text-[14px] leading-snug text-muted-foreground hover:text-foreground"
            >
              {section.title}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
