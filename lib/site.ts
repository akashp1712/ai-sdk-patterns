export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://ai-sdk-patterns.dev";

/** Shared page shell — header, learn, catalog, and footer start on the same left edge. */
export const SITE_SHELL = "mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8";

export const SITE_NAME = "AI SDK Patterns";

export const AUTHOR = {
  name: "Akash Panchal",
  url: "https://github.com/akashp1712",
} as const;

export const COURSE_TITLE = "Building agents from first principles";
export const COURSE_CTA = "Learn to build agents from first principles";

export const COURSE_DESCRIPTION =
  "A free TypeScript course on the Vercel AI SDK v6 — what a language model is, how you call one from Next.js, and how the agent loop works when your code runs in the middle.";

/** ISO date for Course / LearningResource freshness. Bump when curriculum ships. */
export const COURSE_UPDATED = "2026-08-29";
export const COURSE_PUBLISHED = "2026-03-01";
