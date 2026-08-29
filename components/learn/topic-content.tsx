import type { CuratedResource, TopicMeta } from "@/lib/learning-types";
import { getTopicFaqs } from "@/lib/learn-seo";
import { LessonCodeExplorer } from "./lesson-code-explorer";
import { Callout } from "./callout";
import { LearningDiagram } from "./learning-diagrams";
import { TryLabCta } from "./try-lab-cta";
import { CuratedResources } from "./curated-resources";
import { AuthorByline } from "./author-byline";
import { LessonFaqList } from "./lesson-faq";

function DefinitionListItem({ item }: { item: string }) {
  const split = item.split(" — ");
  if (split.length < 2) {
    return <li className="leading-[1.75] text-foreground/90">{item}</li>;
  }
  const [term, ...rest] = split;
  return (
    <li className="leading-[1.75] text-foreground/90">
      <span className="font-medium text-foreground">{term}</span>
      <span className="text-muted-foreground"> — </span>
      {rest.join(" — ")}
    </li>
  );
}

export function TopicContent({
  topic,
  extraResources = [],
}: {
  topic: TopicMeta;
  extraResources?: CuratedResource[];
}) {
  const hasLabs = topic.relatedPatternIds.length > 0;
  const hasResources = hasLabs || extraResources.length > 0;

  return (
    <article className="learn-article">
      <div>
        {topic.sections.map((section, index) => (
          <section
            key={section.id}
            id={section.id}
            className={
              index > 0
                ? "mt-10 sm:mt-12 pt-10 sm:pt-12 border-t border-border/25 scroll-mt-24 sm:scroll-mt-28"
                : "scroll-mt-24 sm:scroll-mt-28"
            }
          >
            <h2 className="text-[1.15rem] sm:text-[1.3rem] font-semibold tracking-tight leading-snug text-foreground mb-4 sm:mb-5 max-w-[40rem]">
              {section.title}
            </h2>

            {section.callout && (
              <div className="max-w-[68ch]">
                <Callout>{section.callout}</Callout>
              </div>
            )}

            {section.lead && (
              <p className="mb-5 sm:mb-6 text-[16px] sm:text-[17.5px] leading-[1.75] sm:leading-[1.8] text-foreground/92 max-w-[68ch]">
                {section.lead}
              </p>
            )}

            <div className="space-y-5 sm:space-y-6 max-w-[68ch]">
              {section.paragraphs.map((p, i) => (
                <p key={i} className="text-[16px] sm:text-[17px] leading-[1.8] sm:leading-[1.85] text-foreground/90">
                  {p}
                </p>
              ))}
            </div>

            {section.diagramId && (
              <div className="not-prose">
                <LearningDiagram id={section.diagramId} />
              </div>
            )}

            {section.listItems && (
              <ul className="mt-6 sm:mt-8 space-y-3.5 sm:space-y-4 list-none pl-0 max-w-[68ch]">
                {section.listItems.map((item) => (
                  <DefinitionListItem key={item} item={item} />
                ))}
              </ul>
            )}

            {section.codeBlocks?.length ? (
              <div className="min-w-0 overflow-x-auto">
                <LessonCodeExplorer
                  files={section.codeBlocks.map((block) => ({
                    filename: block.filename,
                    code: block.code,
                    walkthrough: block.walkthrough,
                  }))}
                />
              </div>
            ) : null}
          </section>
        ))}
      </div>

      {hasResources ? (
        <div
          id="resources"
          className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-border/25 scroll-mt-24 sm:scroll-mt-28"
        >
          <TryLabCta patternIds={topic.relatedPatternIds} />
          {extraResources.length > 0 ? (
            <CuratedResources resources={extraResources} compact={hasLabs} />
          ) : null}
        </div>
      ) : null}
      <LessonFaqList faqs={getTopicFaqs(topic)} />
      <AuthorByline />
    </article>
  );
}
