import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAllTracks, upcomingTracks } from "@/lib/learning-navigation";

export function Syllabus() {
  const tracks = getAllTracks();

  return (
    <ol className="divide-y divide-border/50 border-y border-border/50">
      {tracks.map((track, i) => {
        const n = String(i + 1).padStart(2, "0");
        return (
          <li key={track.id}>
            <Link
              href={`/learn/${track.id}`}
              className="group flex items-baseline gap-5 sm:gap-8 py-6 sm:py-8 hover:bg-muted/20 -mx-4 px-4 sm:-mx-2 sm:px-2 transition-colors"
            >
              <span className="font-mono text-[13px] text-muted-foreground/70 w-7 shrink-0 pt-0.5">
                {n}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[17px] sm:text-lg font-medium tracking-tight">
                  {track.title}
                </span>
                <span className="mt-1.5 block text-[15px] text-muted-foreground leading-relaxed max-w-xl">
                  {track.description}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-foreground group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>
          </li>
        );
      })}
      {upcomingTracks.map((track) => (
        <li
          key={track.title}
          className="flex items-baseline gap-5 sm:gap-8 py-6 sm:py-8 -mx-4 px-4 sm:-mx-2 sm:px-2"
        >
          <span className="font-mono text-[13px] text-muted-foreground/35 w-7 shrink-0">
            —
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-[17px] sm:text-lg font-medium tracking-tight text-muted-foreground/70">
              {track.title}
            </span>
            <span className="mt-1.5 block text-[15px] text-muted-foreground/55 leading-relaxed max-w-xl">
              {track.description}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
