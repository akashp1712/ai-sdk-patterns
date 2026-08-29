import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import {
  getTrack,
  getDay,
  getTopic,
  getTopicPath,
  getPrevTopicRef,
  getNextTopicRef,
  getTopicExtraResources,
} from "@/lib/learning-navigation";
import { lessonJsonLd } from "@/lib/learn-seo";
import { TopicContent } from "@/components/learn/topic-content";
import { ContinueLessonBar } from "@/components/learn/continue-lesson-bar";
import { LessonHeader } from "@/components/learn/lesson-header";
import { LessonToc, LessonTocMobile } from "@/components/learn/lesson-toc";
import { JsonLd } from "@/components/json-ld";

export async function generateStaticParams() {
  const { getAllTracks } = await import("@/lib/learning-navigation");
  const params: { track: string; day: string; topic: string }[] = [];
  for (const track of getAllTracks()) {
    for (const day of track.days) {
      for (const topic of day.topics) {
        params.push({ track: track.id, day: day.id, topic: topic.id });
      }
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string; day: string; topic: string }>;
}): Promise<Metadata> {
  const { track: trackId, day: dayId, topic: topicId } = await params;
  const track = getTrack(trackId);
  const day = getDay(trackId, dayId);
  const topic = getTopic(trackId, dayId, topicId);
  if (!track || !day || !topic) return {};

  const path = getTopicPath(track.id, day.id, topic.id);
  const title = topic.title;
  const description = topic.summary;

  return {
    title,
    description,
    keywords: [
      topic.title,
      track.title,
      "Vercel AI SDK",
      "AI SDK v6",
      "TypeScript",
      "Next.js",
    ],
    authors: [{ name: "Akash Panchal", url: "https://github.com/akashp1712" }],
    openGraph: {
      title: `${title} — AI SDK course`,
      description,
      type: "article",
      url: path,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — AI SDK course`,
      description,
    },
    alternates: {
      canonical: path,
      types: {
        "text/markdown": `${path}.md`,
        "text/plain": "/learn/llms.txt",
      },
    },
  };
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ track: string; day: string; topic: string }>;
}) {
  const { track: trackId, day: dayId, topic: topicId } = await params;
  const track = getTrack(trackId);
  const day = getDay(trackId, dayId);
  const topic = getTopic(trackId, dayId, topicId);
  if (!track || !day || !topic) notFound();

  const prevRef = getPrevTopicRef(trackId, dayId, topicId);
  const nextRef = getNextTopicRef(trackId, dayId, topicId);
  const extraResources = getTopicExtraResources(day, topic);
  const hasResources =
    topic.relatedPatternIds.length > 0 || extraResources.length > 0;

  const tocSections = [
    ...topic.sections.map((s) => ({ id: s.id, title: s.title })),
    ...(hasResources ? [{ id: "resources", title: "Related" }] : []),
    { id: "faq", title: "Common questions" },
  ];

  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,52rem)_13rem] xl:gap-x-16 xl:justify-start">
      <JsonLd data={lessonJsonLd(track, day, topic)} />
      <div className="min-w-0 w-full max-w-[52rem]">
        <LessonHeader track={track} day={day} topic={topic} />
        <LessonTocMobile sections={tocSections} />
        <TopicContent topic={topic} extraResources={extraResources} />
        <ContinueLessonBar trackId={trackId} dayId={dayId} topicId={topicId} />

        <nav className="mt-10 sm:mt-12 pt-8 border-t border-border/35 flex flex-col sm:flex-row justify-between gap-3 sm:gap-4 text-[15px]">
          {prevRef ? (
            <Link
              href={prevRef.href}
              className="text-muted-foreground hover:text-foreground transition-colors w-full sm:max-w-[48%] leading-snug"
            >
              ← {prevRef.topic.title}
            </Link>
          ) : (
            <span />
          )}
          {nextRef ? (
            <Link
              href={nextRef.href}
              className="text-foreground hover:underline underline-offset-4 sm:text-right w-full sm:max-w-[48%] sm:ml-auto leading-snug"
            >
              {nextRef.topic.title} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </div>

      <aside className="hidden xl:block min-w-0">
        <LessonToc sections={tocSections} />
      </aside>
    </div>
  );
}
