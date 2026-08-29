"use client";

import { useState } from "react";
import { CodeViewer } from "@/components/patterns/code-viewer";
import { CodeWalkthrough } from "./code-walkthrough";

function langFromFilename(filename: string): "json" | "tsx" | "typescript" {
  if (filename.endsWith(".json")) return "json";
  if (filename.endsWith(".tsx")) return "tsx";
  return "typescript";
}

export function LessonCodeExplorer({
  files,
}: {
  files: {
    filename: string;
    code: string;
    walkthrough?: { title: string; body: string }[];
    note?: string;
  }[];
}) {
  const [path, setPath] = useState(files[0]?.filename ?? "");
  const active = files.find((f) => f.filename === path) ?? files[0];

  return (
    <div className="my-8">
      <CodeViewer
        files={files.map((f) => ({
          path: f.filename,
          content: f.code,
          lang: langFromFilename(f.filename),
          note: f.note,
        }))}
        onActivePathChange={setPath}
      />
      {active?.walkthrough && <CodeWalkthrough steps={active.walkthrough} />}
    </div>
  );
}
