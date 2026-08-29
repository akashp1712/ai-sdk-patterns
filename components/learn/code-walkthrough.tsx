export function CodeWalkthrough({
  steps,
}: {
  steps: { title: string; body: string }[];
}) {
  return (
    <ol className="mt-8 space-y-6">
      {steps.map((step, i) => (
        <li key={step.title} className="flex gap-4 sm:gap-5">
          <span className="font-mono text-[11px] text-muted-foreground/70 tabular-nums w-6 shrink-0 pt-0.5">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0">
            <p className="text-[15px] font-medium tracking-tight">{step.title}</p>
            <p className="mt-1.5 text-[14px] leading-[1.65] text-muted-foreground">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
