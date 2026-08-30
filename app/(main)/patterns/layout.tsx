import { Suspense } from "react";
import { patterns } from "@/lib/patterns";
import { sortSdkCatalog } from "@/lib/catalog";
import { PatternsSidebar } from "@/components/patterns/patterns-sidebar";
import { SITE_SHELL } from "@/lib/site";
import { cn } from "@/lib/utils";

export default function PatternsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={cn(SITE_SHELL, "py-8 sm:py-10")}>
      <div className="flex gap-8">
        <Suspense fallback={<aside className="w-56 shrink-0 hidden lg:block" />}>
          <PatternsSidebar patterns={sortSdkCatalog(patterns)} />
        </Suspense>
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
