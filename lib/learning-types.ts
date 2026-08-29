export type TopicBadge = "theory" | "lab" | "practice";

export interface TopicSection {
  id: string;
  title: string;
  /** One-sentence orienter for beginners — shown before the paragraphs. */
  lead?: string;
  paragraphs: string[];
  listItems?: string[];
  callout?: string;
  diagramId?: string;
  codeBlocks?: {
    filename: string;
    code: string;
    walkthrough?: { title: string; body: string }[];
  }[];
}

export interface TopicMeta {
  number: string;
  id: string;
  title: string;
  summary: string;
  badges: TopicBadge[];
  resourceCount: number;
  estimatedMinutes: number;
  diagramId?: string;
  relatedPatternIds: string[];
  sections: TopicSection[];
}

export interface CuratedResource {
  title: string;
  href: string;
  type: "lab" | "docs" | "external";
}

export interface DayMeta {
  dayNumber: number;
  id: string;
  title: string;
  summary: string;
  topics: TopicMeta[];
  curatedResources: CuratedResource[];
  estimatedMinutes: number;
  diagramId?: string;
}

export interface LearningTrack {
  id: string;
  title: string;
  description: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  days: DayMeta[];
}
