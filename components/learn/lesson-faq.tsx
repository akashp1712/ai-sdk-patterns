import type { LessonFaq } from "@/lib/learn-seo";

export function LessonFaqList({ faqs }: { faqs: LessonFaq[] }) {
  return (
    <section id="faq" className="mt-10 sm:mt-12 pt-10 sm:pt-12 border-t border-border/25 scroll-mt-24 sm:scroll-mt-28">
      <h2 className="text-[1.15rem] sm:text-[1.3rem] font-semibold tracking-tight leading-snug text-foreground mb-6 sm:mb-8 max-w-[40rem]">
        Common questions
      </h2>
      <dl className="space-y-7 sm:space-y-8 max-w-[68ch]">
        {faqs.map((faq) => (
          <div key={faq.q}>
            <dt className="text-[16px] sm:text-[17px] font-medium leading-snug text-foreground">
              {faq.q}
            </dt>
            <dd className="mt-2 text-[16px] sm:text-[17px] leading-[1.8] sm:leading-[1.85] text-foreground/90">{faq.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
