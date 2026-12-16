import type { Metadata } from "next";

import { contact } from "@/lib/content";
import { venue } from "@/lib/site";
import {
  buildMetadata,
  pageMeta,
  breadcrumbLd,
  graph,
} from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { ContactForm } from "@/components/forms/ContactForm";
import { DirectionsLink } from "@/components/contact/ContactLinks";
import { VenueMap } from "@/components/illustrations/VenueMap";
import { GlyphConnect } from "@/components/illustrations/Glyphs";

export const metadata: Metadata = buildMetadata(pageMeta.contact);

export default function ContactPage() {
  const c = contact;

  return (
    <>
      <JsonLd data={graph(breadcrumbLd("/contact"))} />

      {/* ========================================
          SECTION 01 — CONTACT HERO
      ======================================== */}

      <PageHero
        id="contact-title"
        eyebrow={c.hero.eyebrow}
        title="Have a question?"
        accent="We're here."
        lead={c.hero.sub}
      >
        <GlyphConnect
          className="pointer-events-none absolute right-4 top-0 hidden size-24 -rotate-12 opacity-90 sm:block md:right-[8%] md:size-32 lg:size-44"
        />
      </PageHero>

      {/* ========================================
          SECTION 02 — VENUE AND CONTACT FORM
      ======================================== */}

      <section
        aria-label="Venue and enquiry form"
        className="relative bg-paper py-12 text-void md:py-16"
      >
        <div className="container-x grid items-start gap-10 lg:grid-cols-12 lg:gap-14">

          {/* Venue information */}

          <div className="min-w-0 lg:col-span-5">

            <div className="overflow-hidden rounded-2xl bg-void text-white">

              {/* Original venue illustration */}

              <VenueMap className="block h-auto w-full" />

              {/* Venue details */}

              <div className="p-6 md:p-8">

                <h2 className="eyebrow text-green">
                  {c.venueTitle}
                </h2>

                <address className="mt-4 not-italic">

                  <p className="font-display text-2xl font-extrabold leading-tight tracking-tight md:text-3xl">
                    {venue.name}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-white/75 md:text-base">
                    {venue.lines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </p>

                </address>

                {/* Cylindrical directions button */}

                <DirectionsLink
                  className="group mt-6 inline-flex items-center justify-center gap-3 rounded-full bg-green px-7 py-4 font-mono text-sm font-semibold uppercase tracking-[0.12em] text-void transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green"
                >
                  {c.directions}

                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  >
                    ↗
                  </span>
                </DirectionsLink>

              </div>
            </div>

          </div>

          {/* Contact form */}

          <div className="min-w-0 lg:col-span-7">
            <ContactForm />
          </div>

        </div>
      </section>
    </>
  );
}