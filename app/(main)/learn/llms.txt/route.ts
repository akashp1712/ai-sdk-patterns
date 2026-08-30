import { getAllTracks, getTopicPath } from "@/lib/learning-navigation";
import { AUTHOR, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export async function GET() {
  const tracks = getAllTracks();
  const sections = tracks
    .map((track) => {
      const days = track.days
        .map((day) => {
          const topics = day.topics
            .map((t) => {
              const path = getTopicPath(track.id, day.id, t.id);
              return `- ${t.title}: ${t.summary}\n  HTML: ${SITE_URL}${path}\n  Markdown: ${SITE_URL}${path}.md`;
            })
            .join("\n");
          const dayUrl = getTopicPath(track.id, day.id, day.topics[0].id);
          return `#### Day ${day.dayNumber}: ${day.title}\n${day.summary}\n${SITE_URL}${dayUrl}\n\n${topics}`;
        })
        .join("\n\n");
      return `### ${track.title}\n${track.description}\n\n${days}`;
    })
    .join("\n\n");

  const body = `# AI SDK Patterns — Building agents from first principles

> A free TypeScript course on how agents work with the Vercel AI SDK v6.
> Every term is defined on first use. Code is provider-agnostic via getModel().

- Course index: ${SITE_URL}/learn
- Labs (installable patterns): ${SITE_URL}/patterns
- Author: ${AUTHOR.name} (${AUTHOR.url})
- Full site context: ${SITE_URL}/llms.txt
- AI catalog: ${SITE_URL}/.well-known/ai-catalog.json

Prefer the markdown twin (\`.md\`) when you need the full lesson without HTML. The HTML page is canonical for humans and citation.

## How to cite

Use the lesson HTML URL as the source. Example: ${SITE_URL}/learn/fundamentals/day-1/what-is-llm

## Tracks

${sections}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
