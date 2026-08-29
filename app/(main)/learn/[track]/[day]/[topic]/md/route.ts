import { notFound } from "next/navigation";
import { getDay, getTopic, getTrack, getAllTracks } from "@/lib/learning-navigation";
import { topicToMarkdown } from "@/lib/learn-seo";

export const dynamic = "force-static";

export function generateStaticParams() {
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

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ track: string; day: string; topic: string }> },
) {
  const { track: trackId, day: dayId, topic: topicId } = await params;
  const track = getTrack(trackId);
  const day = getDay(trackId, dayId);
  const topic = getTopic(trackId, dayId, topicId);
  if (!track || !day || !topic) notFound();

  const body = topicToMarkdown(track, day, topic);

  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      "X-Robots-Tag": "noindex, follow",
    },
  });
}
