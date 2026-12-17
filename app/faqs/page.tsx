
import type { Metadata } from "next";
import Link from "next/link";
import { faqs } from "@/lib/content";
import {
  buildMetadata,
  pageMeta,
  breadcrumbLd,
  faqLd,
  graph,
} from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { FaqAccordion } from "@/components/faq/FaqAccordion";
import { GlyphLearn } from "@/components/illustrations/Glyphs";

export const metadata: Metadata = buildMetadata(pageMeta.faqs);

export default function FaqsPage() {
  return (
    <>
      <JsonLd data={graph(breadcrumbLd("/faqs"), faqLd)} />

      {/* FAQ Hero */}

      <PageHero
        id="faqs-title"
        eyebrow={faqs.eyebrow}
        title={faqs.title.split(", ")[0] + ","}
        accent={faqs.title.split(", ").slice(1).join(", ")}
      >
        <GlyphLearn
          className="pointer-events-none absolute right-4 top-0 hidden size-24 rotate-12 opacity-90 sm:block md:right-[8%] md:size-32 lg:size-44"
        />
      </PageHero>

      {/* Responsive FAQ Accordion */}

      <section
        aria-label="Frequently asked questions"
        className="relative bg-paper py-12 text-void md:py-16"
      >
        <div className="container-x">
          <div className="mx-auto w-full max-w-4xl min-[1024px]:max-w-none">
            <FaqAccordion items={faqs.items} />
          </div>
        </div>
      </section>

      {/* Contact CTA */}

      <section
        aria-labelledby="still-title"
        className="on-green bg-green py-16 text-void md:py-20"
      >
        <div className="container-x flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">

          <div>
            <h2
              id="still-title"
              className="font-display text-[clamp(1.54rem,3.5vw,3.15rem)] font-extrabold leading-none tracking-tight"
            >
              {faqs.still}
            </h2>

            <p className="mt-2 text-lg">
              {faqs.stillBody}
            </p>
          </div>

          {/* Cylindrical Contact Button */}

          <Link
            href="/contact"
            className="group inline-flex shrink-0 items-center justify-center gap-4 rounded-full bg-void px-8 py-4 font-mono text-sm font-semibold uppercase tracking-[0.14em] text-white transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-void"
          >
            Contact the team

            <span
              aria-hidden="true"
              className="text-green transition-transform duration-300 group-hover:translate-x-1"
            >
              →
            </span>
          </Link>

        </div>
      </section>
    </>
  );
}
