import { notFound, redirect } from "next/navigation";
import { getTrack, getFirstTopicPathForTrack } from "@/lib/learning-navigation";

export async function generateStaticParams() {
  const { getAllTracks } = await import("@/lib/learning-navigation");
  return getAllTracks().map((t) => ({ track: t.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string }>;
}) {
  const { track: trackId } = await params;
  const track = getTrack(trackId);
  if (!track) return {};
  const first = getFirstTopicPathForTrack(trackId);
  return {
    title: track.title,
    description: track.description,
    robots: { index: false, follow: true },
    alternates: { canonical: first ?? "/learn" },
  };
}

export default async function TrackPage({
  params,
}: {
  params: Promise<{ track: string }>;
}) {
  const { track: trackId } = await params;
  const track = getTrack(trackId);
  if (!track) notFound();

  const first = getFirstTopicPathForTrack(trackId);
  if (first) redirect(first);

  notFound();
}
