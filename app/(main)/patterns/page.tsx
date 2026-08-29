import { Suspense } from "react";
import { patterns } from "@/lib/patterns";
import { PatternsClient } from "./patterns-client";

export const metadata = {
  title: "Labs",
  description:
    "Installable Vercel AI SDK labs — streaming, tools, agents, RAG, and workflows. Best after the corresponding lesson.",
  openGraph: {
    title: "Labs | AI SDK Patterns",
    description:
      "Installable Next.js labs for the Vercel AI SDK. Start with the syllabus if you're learning.",
  },
};

export default function PatternsPage() {
  return (
    <Suspense>
      <PatternsClient patterns={patterns} />
    </Suspense>
  );
}
