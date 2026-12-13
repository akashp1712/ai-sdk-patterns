import { getPattern } from "./patterns";
import type { DayMeta, LearningTrack, TopicMeta } from "./learning-types";
import {
  flattenCurriculum,
  getFirstTopicPathForTrack,
  getTopicPath,
} from "./learning-navigation";
import {
  AUTHOR,
  COURSE_DESCRIPTION,
  COURSE_PUBLISHED,
  COURSE_TITLE,
  COURSE_UPDATED,
  SITE_NAME,
  SITE_URL,
} from "./site";

export interface LessonFaq {
  q: string;
  a: string;
}

export function getTopicFaqs(topic: TopicMeta): LessonFaq[] {
  const titleLooksLikeQuestion = /^(what|why|how|when)\b/i.test(topic.title);
  const faqs: LessonFaq[] = [
    titleLooksLikeQuestion
      ? { q: topic.title.includes("?") ? topic.title : `${topic.title}?`, a: topic.summary }
      : { q: `What is “${topic.title}”?`, a: topic.summary },
  ];

  const hook = topic.sections.find((s) => s.id === "hook");
  if (hook?.paragraphs[0]) {
    faqs.push({
      q: "What will I be able to do after this lesson?",
      a: hook.paragraphs[0],
    });
  }

  faqs.push({
    q: "How long does this lesson take?",
    a: `About ${topic.estimatedMinutes} minutes of reading. It is a free chapter in the AI SDK Patterns TypeScript course.`,
  });

  const tradeoff = topic.sections.find(
    (s) => s.id === "tradeoffs" || s.title.toLowerCase().includes("trade-off") || s.title.toLowerCase().includes("when not"),
  );
  if (tradeoff?.paragraphs[0]) {
    faqs.push({
      q: "When should I not use this?",
      a: tradeoff.paragraphs[0],
    });
  }

  return faqs;
}

export function topicToMarkdown(
  track: LearningTrack,
  day: DayMeta,
  topic: TopicMeta,
): string {
  const url = `${SITE_URL}${getTopicPath(track.id, day.id, topic.id)}`;
  const lines: string[] = [
    `---`,
    `title: ${JSON.stringify(topic.title)}`,
    `summary: ${JSON.stringify(topic.summary)}`,
    `track: ${JSON.stringify(track.title)}`,
    `day: ${day.dayNumber}`,
    `minutes: ${topic.estimatedMinutes}`,
    `author: ${JSON.stringify(AUTHOR.name)}`,
    `url: ${url}`,
    `dateModified: ${COURSE_UPDATED}`,
    `---`,
    ``,
    `# ${topic.title}`,
    ``,
    topic.summary,
    ``,
    `*${track.title} · Day ${day.dayNumber}: ${day.title} · ~${topic.estimatedMinutes} min. Written by [${AUTHOR.name}](${AUTHOR.url}).*`,
    ``,
    `Canonical: ${url}`,
    ``,
  ];

  for (const section of topic.sections) {
    lines.push(`## ${section.title}`, ``);
    if (section.callout) {
      lines.push(`> ${section.callout}`, ``);
    }
    if (section.lead) {
      lines.push(section.lead, ``);
    }
    for (const p of section.paragraphs) {
      lines.push(p, ``);
    }
    if (section.listItems?.length) {
      for (const item of section.listItems) {
        lines.push(`- ${item}`);
      }
      lines.push(``);
    }
    if (section.codeBlocks?.length) {
      for (const block of section.codeBlocks) {
        lines.push(`### ${block.filename}`, ``, "```ts", block.code.trimEnd(), "```", ``);
        if (block.walkthrough?.length) {
          for (const step of block.walkthrough) {
            lines.push(`- **${step.title}.** ${step.body}`);
          }
          lines.push(``);
        }
      }
    }
  }

  if (topic.relatedPatternIds.length) {
    lines.push("## Related patterns", "");
    for (const id of topic.relatedPatternIds) {
      const pattern = getPattern(id);
      if (pattern) lines.push(`- [${pattern.title}](${SITE_URL}/patterns/${id})`);
    }
    lines.push("");
  }

  const faqs = getTopicFaqs(topic);
  lines.push(`## Common questions`, ``);
  for (const faq of faqs) {
    lines.push(`### ${faq.q}`, ``, faq.a, ``);
  }

  return lines.join("\n");
}

export function lessonJsonLd(
  track: LearningTrack,
  day: DayMeta,
  topic: TopicMeta,
) {
  const path = getTopicPath(track.id, day.id, topic.id);
  const url = `${SITE_URL}${path}`;
  const faqs = getTopicFaqs(topic);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["LearningResource", "TechArticle"],
        "@id": `${url}#lesson`,
        headline: topic.title,
        name: topic.title,
        description: topic.summary,
        url,
        inLanguage: "en",
        datePublished: COURSE_PUBLISHED,
        dateModified: COURSE_UPDATED,
        timeRequired: `PT${topic.estimatedMinutes}M`,
        isAccessibleForFree: true,
        learningResourceType: "lesson",
        educationalLevel: track.difficulty,
        author: {
          "@type": "Person",
          name: AUTHOR.name,
          url: AUTHOR.url,
        },
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          url: SITE_URL,
        },
        isPartOf: {
          "@type": "Course",
          name: COURSE_TITLE,
          url: `${SITE_URL}/learn`,
        },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: [".learn-article", "h1"],
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Learn", item: `${SITE_URL}/learn` },
          {
            "@type": "ListItem",
            position: 2,
            name: track.title,
            item: `${SITE_URL}${getFirstTopicPathForTrack(track.id) ?? `/learn/${track.id}`}`,
          },
          { "@type": "ListItem", position: 3, name: topic.title, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
    ],
  };
}

export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}#org`,
        name: SITE_NAME,
        url: SITE_URL,
        sameAs: ["https://github.com/akashp1712/ai-sdk-patterns", AUTHOR.url],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}#website`,
        name: SITE_NAME,
        url: SITE_URL,
        publisher: { "@id": `${SITE_URL}#org` },
        inLanguage: "en",
      },
      {
        "@type": "Course",
        "@id": `${SITE_URL}/learn#course`,
        name: COURSE_TITLE,
        description: COURSE_DESCRIPTION,
        url: `${SITE_URL}/learn`,
        isAccessibleForFree: true,
        provider: {
          "@type": "Person",
          name: AUTHOR.name,
          url: AUTHOR.url,
        },
      },
    ],
  };
}

export function courseJsonLd() {
  const parts = flattenCurriculum().map((item, i) => ({
    "@type": "ListItem" as const,
    position: i + 1,
    item: {
      "@type": "LearningResource",
      name: item.topic.title,
      description: item.topic.summary,
      url: `${SITE_URL}${item.href}`,
      timeRequired: `PT${item.topic.estimatedMinutes}M`,
    },
  }));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}#org`,
        name: SITE_NAME,
        url: SITE_URL,
        sameAs: [
          "https://github.com/akashp1712/ai-sdk-patterns",
          AUTHOR.url,
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}#website`,
        name: SITE_NAME,
        url: SITE_URL,
        publisher: { "@id": `${SITE_URL}#org` },
        inLanguage: "en",
      },
      {
        "@type": "Course",
        "@id": `${SITE_URL}/learn#course`,
        name: COURSE_TITLE,
        description: COURSE_DESCRIPTION,
        url: `${SITE_URL}/learn`,
        isAccessibleForFree: true,
        inLanguage: "en",
        dateModified: COURSE_UPDATED,
        provider: {
          "@type": "Person",
          name: AUTHOR.name,
          url: AUTHOR.url,
        },
        hasCourseInstance: {
          "@type": "CourseInstance",
          courseMode: "online",
          courseWorkload: "PT6H",
        },
      },
      {
        "@type": "ItemList",
        name: "Course chapters",
        numberOfItems: parts.length,
        itemListElement: parts,
      },
    ],
  };
}
