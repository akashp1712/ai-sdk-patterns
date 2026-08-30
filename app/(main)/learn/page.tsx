import { CurriculumIndex } from "@/components/learn/curriculum-index";
import { JsonLd } from "@/components/json-ld";
import { courseJsonLd } from "@/lib/learn-seo";
import { COURSE_CTA, COURSE_DESCRIPTION } from "@/lib/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: COURSE_CTA,
  description: COURSE_DESCRIPTION,
  alternates: {
    canonical: "/learn",
    types: {
      "text/plain": "/learn/llms.txt",
    },
  },
  openGraph: {
    title: COURSE_CTA,
    description:
      "Free TypeScript curriculum: the model, the agent loop, and context — then installable patterns.",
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
