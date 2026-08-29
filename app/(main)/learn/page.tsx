import { CurriculumIndex } from "@/components/learn/curriculum-index";
import { JsonLd } from "@/components/json-ld";
import { courseJsonLd } from "@/lib/learn-seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Learn AI SDK from first principles",
  description:
    "A free TypeScript course on the Vercel AI SDK v6 — what a language model is, how you call one from Next.js, and how the agent loop works when your code runs in the middle.",
  alternates: {
    canonical: "/learn",
    types: {
      "text/plain": "/learn/llms.txt",
    },
  },
  openGraph: {
    title: "Learn AI SDK from first principles",
    description:
      "Free TypeScript curriculum: the model, the agent loop, and context — with installable labs.",
    url: "/learn",
    type: "website",
  },
};

export default function LearnPage() {
  return (
    <>
      <JsonLd data={courseJsonLd()} />
      <CurriculumIndex />
    </>
  );
}
