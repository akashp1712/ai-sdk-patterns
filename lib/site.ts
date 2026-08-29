export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://ai-sdk-patterns.dev";

export const SITE_NAME = "AI SDK Patterns";

export const AUTHOR = {
  name: "Akash Panchal",
  url: "https://github.com/akashp1712",
} as const;

/** ISO date for Course / LearningResource freshness. Bump when curriculum ships. */
export const COURSE_UPDATED = "2026-08-29";
export const COURSE_PUBLISHED = "2026-03-01";
