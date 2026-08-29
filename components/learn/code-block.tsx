"use client";

import { CodeBlock as Highlighted } from "@/components/code-block";
import { CopyButton } from "@/components/copy-button";

function langFromFilename(filename: string): "json" | "tsx" | "typescript" {
  if (filename.endsWith(".json")) return "json";
  if (filename.endsWith(".tsx")) return "tsx";
  return "typescript";
}

export function CodeBlock({ filename, children }: { filename: string; children: string }) {
  return (
    <div className="my-6 rounded-xl border border-border/50 overflow-hidden bg-card">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/50 bg-muted/15">
        <span className="text-[13px] font-mono text-muted-foreground truncate">{filename}</span>
        <CopyButton text={children} className="text-muted-foreground shrink-0" />
      </div>
      <div className="p-4 sm:p-5 bg-[#fafafa] dark:bg-[#0a0a0a] overflow-x-auto">
        <Highlighted code={children} lang={langFromFilename(filename)} hideCopyButton />
      </div>
    </div>
  );
}
