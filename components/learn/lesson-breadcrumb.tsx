import Link from "next/link";
import { getPatternLessonLink } from "@/lib/learning-navigation";
import { BookOpen } from "lucide-react";

export function LessonBreadcrumb({ patternId }: { patternId: string }) {
  const lesson = getPatternLessonLink(patternId);
  if (!lesson) return null;

  return (
    <Link
      href={lesson.href}
      className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
    >
      <BookOpen className="h-4 w-4" />
      Part of {lesson.trackTitle} → {lesson.topicTitle}
    </Link>
  );
}
