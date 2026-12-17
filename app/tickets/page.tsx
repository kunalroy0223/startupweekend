import type { Metadata } from "next";
import Link from "next/link";
import { tickets } from "@/lib/content";
import {
  buildMetadata,
  pageMeta,
  breadcrumbLd,
  graph,
} from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { SplitReveal } from "@/components/animation/SplitReveal";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Marquee } from "@/components/animation/Marquee";
import { TicketObject } from "@/components/tickets/TicketObject";
import { Spark } from "@/components/illustrations/Glyphs";
import { Stamp } from "@/components/illustrations/Stamp";

export const metadata: Metadata = buildMetadata(pageMeta.tickets);

export default function TicketsPage() {
  const t = tickets;

  return (
    <>
      <JsonLd data={graph(breadcrumbLd("/tickets"))} />

      {/* ========================================
          SECTION 01 — TICKET HERO
      ======================================== */}

      <section
        aria-labelledby="tickets-title"
        className="relative overflow-hidden bg-void pb-12 pt-28 text-white md:pb-16 md:pt-36"
      >
        {/* Background grid */}

        <div
          aria-hidden="true"
          className="grid-field pointer-events-none absolute inset-0 opacity-25"
        />

        {/* Green radial glow */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-15%] top-[-10%] h-[70vh] w-[70vw] [background:radial-gradient(closest-side,rgb(57_196_99/0.14),transparent)]"
        />

        <div className="container-x relative grid items-center gap-10 lg:grid-cols-12 lg:gap-14">

          {/* Hero content */}

          <div className="lg:col-span-6">
            <Eyebrow className="text-green">
              {t.hero.eyebrow}
            </Eyebrow>

            <h1
              id="tickets-title"
              className="mt-6 font-display text-[clamp(1.85rem,4.35vw,4.85rem)] font-extrabold leading-[0.98] tracking-[-0.05em]"
            >
              <SplitReveal
                text="54 hours."
                immediate
              />

              <span className="block">
                <SplitReveal
                  text="Three days."
                  immediate
                  delay={220}
                  wordClassName="text-green"
                />
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/75 md:text-lg">
              {t.hero.sub}
            </p>
          </div>

          {/* Original ticket object */}

          <div className="min-w-0 lg:col-span-6">
            <h2 className="sr-only">
              {t.ticketTitle}
            </h2>

            <TicketObject />
          </div>

        </div>
      </section>

      {/* ========================================
          SECTION 02 — STATUS MARQUEE
      ======================================== */}

      <div
        aria-hidden="true"
        className="on-green relative z-10 overflow-hidden bg-green py-2.5 text-void md:py-3"
      >
        <Marquee speed={28}>
          {Array.from({ length: 4 }, (_, i) => (
            <span
              key={i}
              className="mx-5 flex shrink-0 items-center gap-5 whitespace-nowrap font-display text-lg font-extrabold uppercase tracking-tight md:text-2xl"
            >
              {t.status}

              <Spark className="size-4 shrink-0 md:size-5" />

              {t.statusTitle}

              <Spark className="size-4 shrink-0 md:size-5" />
            </span>
          ))}
        </Marquee>
      </div>

      {/* ========================================
          SECTION 03 — WHAT'S INCLUDED
      ======================================== */}

      <section
        aria-labelledby="included-title"
        className="relative overflow-hidden bg-paper py-12 text-void md:py-16"
      >
        <div className="container-x grid gap-8 md:grid-cols-12 md:gap-12">

          {/* Section heading and stamp */}

          <div className="relative md:col-span-5">

            <h2
              id="included-title"
              className="font-display text-[clamp(1.85rem,4.35vw,4.85rem)] font-extrabold leading-[0.98] tracking-[-0.05em]"
            >
              {t.includedTitle}
            </h2>

            <Stamp
              className="mt-6 size-28 md:mt-8 md:size-36 lg:size-40"
              text="ACCESS ALL 3 DAYS · 54 HOURS · "
            />

          </div>

          {/* Included benefits */}

          <div className="md:col-span-6 md:col-start-7">

            <ul className="space-y-4 md:space-y-5">

              {t.included.map((item, i) => (
                <li
                  key={item}
                  className="flex items-center gap-4 text-base font-medium leading-relaxed md:text-lg"
                >
                  {/* Circular checkmark */}

                  <span
                    aria-hidden="true"
                    className={
                      [
                        "bg-green text-void",
                        "bg-void text-green",
                        "bg-slate text-void",
                      ][i % 3] +
                      " grid size-8 shrink-0 place-items-center rounded-full md:size-9"
                    }
                  >
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      className="size-4"
                    >
                      <path
                        d="M3 8.5l3 3 7-7"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>

                  <span>{item}</span>
                </li>
              ))}

            </ul>

          </div>

        </div>
      </section>

      {/* ========================================
          SECTION 04 — TICKET STATUS CTA
      ======================================== */}

      <section
        aria-labelledby="status-title"
        className="relative overflow-hidden bg-[#DCE7F2] py-12 text-void md:py-16"
      >
        <div className="container-x grid gap-8 md:grid-cols-12 md:items-center md:gap-10">

          {/* Ticket status content */}

          <div className="md:col-span-8">

            {/* Minimal status indicator */}

            <p className="eyebrow inline-flex items-center gap-2.5 text-void/70">
              <span
                aria-hidden="true"
                className="relative flex size-2.5 shrink-0"
              >
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-green opacity-50 motion-reduce:animate-none" />

                <span className="relative inline-flex size-2.5 rounded-full bg-green" />
              </span>

              {t.status}
            </p>

            <h2
              id="status-title"
              className="mt-5 font-display text-[clamp(1.85rem,4.35vw,4.85rem)] font-extrabold leading-[0.98] tracking-[-0.05em]"
            >
              {t.statusTitle}
            </h2>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-void/75 md:text-lg">
              {t.statusBody}
            </p>

          </div>

          {/* Ticket CTA */}

          <div className="flex flex-col items-start gap-4 md:col-span-4 md:items-end">

            {/* Cylindrical disabled ticket button */}

            <button
              type="button"
              disabled
              aria-disabled="true"
              className="inline-flex cursor-not-allowed items-center justify-center gap-3 rounded-full border-2 border-dashed border-void/40 bg-transparent px-8 py-4 font-mono text-sm font-semibold uppercase tracking-[0.12em] text-void/60"
            >
              {t.cta}

              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="size-4 shrink-0"
              >
                <rect
                  x="5"
                  y="10"
                  width="14"
                  height="11"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />

                <path
                  d="M8 10V7a4 4 0 018 0v3"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />

                <path
                  d="M12 14v3"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            {/* Stay tuned message */}

            <p className="font-display text-xl font-semibold leading-tight tracking-tight md:text-2xl">
              {t.stay}
            </p>

            {/* Contact link */}

            <Link
              href="/contact"
              className="group inline-flex flex-wrap items-center gap-2 font-mono text-xs uppercase leading-relaxed tracking-[0.1em] text-void/70 transition-colors hover:text-void"
            >
              <span className="underline underline-offset-4 group-hover:no-underline">
                Questions in the meantime? Contact us
              </span>

              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </Link>

          </div>

        </div>
      </section>
    </>
  );
}