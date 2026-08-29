"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { flattenCurriculum } from "@/lib/learning-navigation";

export function LearnSidebar() {
  const pathname = usePathname();
  const items = flattenCurriculum();
  const activeTrackId = pathname?.split("/")[2];
  const onLearnIndex = pathname === "/learn";

  const byTrack = items.reduce(
    (acc, item) => {
      if (!acc[item.trackId]) {
        acc[item.trackId] = {
          title: item.trackTitle,
          days: new Map<number, { dayId: string; dayTitle: string; topics: typeof items }>(),
        };
      }
      const track = acc[item.trackId];
      if (!track.days.has(item.dayNumber)) {
        track.days.set(item.dayNumber, {
          dayId: item.dayId,
          dayTitle: item.dayTitle,
          topics: [],
        });
      }
      track.days.get(item.dayNumber)!.topics.push(item);
      return acc;
    },
    {} as Record<
      string,
      {
        title: string;
        days: Map<number, { dayId: string; dayTitle: string; topics: typeof items }>;
      }
    >,
  );

  return (
    <aside className="hidden xl:block w-[220px] shrink-0">
      <nav className="sticky top-28 space-y-8 text-[14px]">
        <Link
          href="/learn"
          className={cn(
            "block leading-snug transition-colors",
            onLearnIndex
              ? "text-foreground font-semibold"
              : "text-foreground/70 font-medium hover:text-foreground",
          )}
        >
          Course index
        </Link>

        {Object.entries(byTrack).map(([trackId, track]) => (
          <div key={trackId} className="space-y-4">
            <p
              className={cn(
                "text-[15px] font-semibold leading-snug",
                activeTrackId === trackId ? "text-foreground" : "text-foreground/75",
              )}
            >
              {track.title}
            </p>
            {[...track.days.entries()]
              .sort(([a], [b]) => a - b)
              .map(([dayNumber, day]) => (
                <div key={day.dayId} className="space-y-2">
                  <p className="text-[13px] font-medium text-foreground/55 leading-snug pl-0.5">
                    Day {dayNumber}
                    <span className="text-foreground/30"> · </span>
                    <span className="text-foreground/55">{day.dayTitle}</span>
                  </p>
                  <ul className="space-y-0.5">
                    {day.topics.map((item) => {
                      const active = pathname === item.href;
                      return (
                        <li key={item.topicId}>
                          <Link
                            href={item.href}
                            className={cn(
                              "block py-1.5 pl-2.5 -ml-0.5 border-l-2 leading-snug transition-colors",
                              active
                                ? "border-foreground text-foreground font-semibold"
                                : "border-transparent text-foreground/70 font-medium hover:text-foreground hover:border-border",
                            )}
                          >
                            {item.topic.title}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}
