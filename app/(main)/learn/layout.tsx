import { LearnSidebar } from "@/components/learn/learn-sidebar";
import { SITE_SHELL } from "@/lib/site";
import { cn } from "@/lib/utils";

export default function LearnLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={cn(SITE_SHELL, "py-6 sm:py-10 lg:py-14")}>
      <div className="flex gap-8 xl:gap-14">
        <LearnSidebar />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
