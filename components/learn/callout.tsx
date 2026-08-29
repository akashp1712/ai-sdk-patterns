export function Callout({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-5 sm:my-6 rounded-lg border border-border/45 bg-muted/20 px-4 sm:px-5 py-3.5 sm:py-4 text-[15.5px] sm:text-[16.5px] leading-[1.75] text-foreground/88">
      {children}
    </div>
  );
}
