import { LearnSidebar } from "@/components/learn/learn-sidebar";

export default function LearnLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-14">
      <div className="flex gap-8 xl:gap-14">
        <LearnSidebar />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
