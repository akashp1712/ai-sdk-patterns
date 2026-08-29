import type { CuratedResource, DayMeta, LearningTrack, TopicMeta } from "./learning-types";
import { learningTracks } from "./learning-tracks";

export function getAllTracks(): LearningTrack[] {
  return learningTracks;
}

export function getCurriculumStats() {
  let days = 0;
  let topics = 0;
  let minutes = 0;
  for (const track of learningTracks) {
    days += track.days.length;
    for (const day of track.days) {
      minutes += day.estimatedMinutes;
      topics += day.topics.length;
    }
  }
  return { tracks: learningTracks.length, days, topics, minutes };
}

/** Tracks being written — shown as the rest of the syllabus, not as 404s. */
export const upcomingTracks = [
  {
    title: "Retrieval",
    description: "When the answer lives in your files, not in the conversation.",
  },
  {
    title: "Voice",
    description: "The same loop, spoken.",
  },
  {
    title: "Evaluation",
    description: "A way to tell if the agent is getting better.",
  },
] as const;

export function getTrack(trackId: string): LearningTrack | undefined {
  return learningTracks.find((t) => t.id === trackId);
}

export function getDay(trackId: string, dayId: string): DayMeta | undefined {
  const track = getTrack(trackId);
  return track?.days.find((d) => d.id === dayId);
}

export function getTopic(
  trackId: string,
  dayId: string,
  topicId: string,
): TopicMeta | undefined {
  const day = getDay(trackId, dayId);
  return day?.topics.find((t) => t.id === topicId);
}

export function getDayPath(trackId: string, dayId: string): string {
  return `/learn/${trackId}/${dayId}`;
}

export function getTopicPath(trackId: string, dayId: string, topicId: string): string {
  return `/learn/${trackId}/${dayId}/${topicId}`;
}

export function getFirstTopicPath(): string {
  const track = learningTracks[0];
  const day = track.days[0];
  const topic = day.topics[0];
  return getTopicPath(track.id, day.id, topic.id);
}

export function getFirstTopicPathForTrack(trackId: string): string | null {
  const track = getTrack(trackId);
  if (!track) return null;
  const day = track.days[0];
  const topic = day?.topics[0];
  if (!day || !topic) return null;
  return getTopicPath(track.id, day.id, topic.id);
}

export function getFirstTopicPathForDay(trackId: string, dayId: string): string | null {
  const day = getDay(trackId, dayId);
  if (!day?.topics[0]) return null;
  return getTopicPath(trackId, dayId, day.topics[0].id);
}

export interface FlatTopicRef {
  trackId: string;
  trackTitle: string;
  dayId: string;
  dayNumber: number;
  dayTitle: string;
  topicId: string;
  topic: TopicMeta;
  href: string;
}

export function flattenCurriculum(): FlatTopicRef[] {
  const items: FlatTopicRef[] = [];
  for (const track of learningTracks) {
    for (const day of track.days) {
      for (const topic of day.topics) {
        items.push({
          trackId: track.id,
          trackTitle: track.title,
          dayId: day.id,
          dayNumber: day.dayNumber,
          dayTitle: day.title,
          topicId: topic.id,
          topic,
          href: getTopicPath(track.id, day.id, topic.id),
        });
      }
    }
  }
  return items;
}

export function getNextTopicRef(
  trackId: string,
  dayId: string,
  topicId: string,
): FlatTopicRef | null {
  const flat = flattenCurriculum();
  const index = flat.findIndex(
    (item) =>
      item.trackId === trackId && item.dayId === dayId && item.topicId === topicId,
  );
  if (index === -1 || index >= flat.length - 1) return null;
  return flat[index + 1];
}

export function getPrevTopicRef(
  trackId: string,
  dayId: string,
  topicId: string,
): FlatTopicRef | null {
  const flat = flattenCurriculum();
  const index = flat.findIndex(
    (item) =>
      item.trackId === trackId && item.dayId === dayId && item.topicId === topicId,
  );
  if (index <= 0) return null;
  return flat[index - 1];
}

export function getPatternLessonLink(patternId: string): {
  trackId: string;
  dayId: string;
  topicId: string;
  trackTitle: string;
  dayTitle: string;
  topicTitle: string;
  href: string;
} | null {
  for (const track of learningTracks) {
    for (const day of track.days) {
      for (const topic of day.topics) {
        if (topic.relatedPatternIds.includes(patternId)) {
          return {
            trackId: track.id,
            dayId: day.id,
            topicId: topic.id,
            trackTitle: track.title,
            dayTitle: day.title,
            topicTitle: topic.title,
            href: getTopicPath(track.id, day.id, topic.id),
          };
        }
      }
    }
  }
  return null;
}

export function countLabsForDay(day: DayMeta): number {
  const ids = new Set<string>();
  for (const topic of day.topics) {
    for (const id of topic.relatedPatternIds) ids.add(id);
  }
  return ids.size;
}

/** Day-level docs/labs that are not already linked via the topic's related patterns. */
export function getTopicExtraResources(
  day: DayMeta,
  topic: TopicMeta,
): CuratedResource[] {
  const labHrefs = new Set(
    topic.relatedPatternIds.map((id) => `/patterns/${id}`),
  );
  return day.curatedResources.filter(
    (r) => r.type !== "lab" || !labHrefs.has(r.href),
  );
}
