import { getLearningDiagram } from "@/components/diagrams";

export function LearningDiagram({ id, className }: { id: string; className?: string }) {
  const Component = getLearningDiagram(id);
  if (!Component) {
    if (process.env.NODE_ENV !== "production") {
      return (
        <p className="my-6 rounded-lg border border-dashed border-border/60 px-4 py-3 text-[14px] text-muted-foreground">
          Missing diagram: <code className="font-mono text-foreground/80">{id}</code>
        </p>
      );
    }
    return null;
  }
  return <Component className={className} />;
}
