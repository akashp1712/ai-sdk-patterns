import type { MetadataRoute } from "next";
import { patterns } from "@/lib/patterns";
import { flattenCurriculum } from "@/lib/learning-navigation";
import { COURSE_UPDATED, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(COURSE_UPDATED);

  const patternPages = patterns.map((p) => ({
    url: `${SITE_URL}/patterns/${p.id}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const lessonPages = flattenCurriculum().map((item) => ({
    url: `${SITE_URL}${item.href}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  return [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/learn`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    ...lessonPages,
    {
      url: `${SITE_URL}/patterns`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/compose`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    ...patternPages,
  ];
}
