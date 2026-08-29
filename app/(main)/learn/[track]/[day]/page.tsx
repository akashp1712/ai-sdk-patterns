import { notFound, redirect } from "next/navigation";
import { getTrack, getDay, getFirstTopicPathForDay } from "@/lib/learning-navigation";

export async function generateStaticParams() {
  const { getAllTracks } = await import("@/lib/learning-navigation");
  const params: { track: string; day: string }[] = [];
  for (const track of getAllTracks()) {
    for (const day of track.days) {
      params.push({ track: track.id, day: day.id });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string; day: string }>;
}) {
  const { track: trackId, day: dayId } = await params;
  const day = getDay(trackId, dayId);
  if (!day) return {};
  const first = getFirstTopicPathForDay(trackId, dayId);
  return {
    title: `Day ${day.dayNumber}: ${day.title}`,
    description: day.summary,
    robots: { index: false, follow: true },
    alternates: { canonical: first ?? "/learn" },
  };
}

export default async function DayPage({
  params,
}: {
  params: Promise<{ track: string; day: string }>;
}) {
  const { track: trackId, day: dayId } = await params;
  const track = getTrack(trackId);
  const day = getDay(trackId, dayId);
  if (!track || !day) notFound();

  const first = getFirstTopicPathForDay(trackId, dayId);
  if (first) redirect(first);

  notFound();
}
