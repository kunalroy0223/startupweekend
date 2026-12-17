
import type { Metadata } from "next";
import Link from "next/link";
import { schedule } from "@/lib/content";
import { event } from "@/lib/site";
import {
  buildMetadata,
  pageMeta,
  breadcrumbLd,
  graph,
} from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { TicketButton } from "@/components/ui/TicketButton";
import { ScheduleJourney } from "@/components/schedule/ScheduleJourney";
import { cn } from "@/lib/cn";

export const metadata: Metadata = buildMetadata(pageMeta.schedule);

/* Day colours */

const dayColours = [
  "bg-green text-void",
  "bg-[#DCE7F2] text-void",
  "bg-slate text-void",
];

export default function SchedulePage() {
  const h = schedule.hero;

  return (
    <>
      <JsonLd data={graph(breadcrumbLd("/schedule"))} />

      {/* Schedule Hero */}

      <PageHero
        id="schedule-title"
        eyebrow={h.eyebrow}
        title={(
          h.title.split(". ").slice(0, 2).join(". ") + "."
        ).replace("One team.", "One\u00A0team.")}
        accent={h.title.split(". ").slice(2).join(". ")}
        titleClassName="max-w-[24ch]"
        accentNewLine
      >
        {/* Description and event date */}

        <div className="mt-6 grid gap-5 md:grid-cols-12 md:items-end">
          <p className="max-w-xl text-base leading-relaxed text-white/75 md:col-span-7 md:text-lg">
            {h.sub}
          </p>

          <p className="font-display text-xl font-extrabold tracking-tight text-green md:col-span-5 md:text-right md:text-2xl">
            <time dateTime={`${event.startDate}/${event.endDate}`}>
              {event.datesUpper}
            </time>
          </p>
        </div>

        {/* Day navigation */}

        <nav
          aria-label="Jump to a day"
          className="mt-8 grid grid-cols-3 gap-2 sm:gap-3 md:mt-10 md:gap-4"
        >
          {schedule.days.map((d, i) => (
            <a
              key={d.id}
              href={`#${d.id}`}
              className={cn(
                "group relative flex min-w-0 flex-col justify-between",
                "min-h-[6rem] rounded-xl p-3 sm:p-4 md:min-h-[8rem] md:p-5",
                "transition-transform duration-300",
                "motion-safe:hover:-translate-y-1",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green",
                dayColours[i]
              )}
            >
              {/* Day number */}

              <span className="font-mono text-[0.65rem] font-medium uppercase tracking-[0.12em] sm:text-xs">
                DAY {d.num}
              </span>

              {/* Weekday and arrow */}

              <div className="mt-3 flex items-end justify-between gap-2">
                <span className="font-display text-[clamp(0.85rem,2.5vw,2rem)] font-extrabold leading-tight tracking-[-0.035em]">
                  {d.weekday}
                </span>

                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="hidden size-5 shrink-0 transition-transform duration-300 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:translate-y-0.5 sm:block md:size-6"
                >
                  <path d="M5 5L19 19" />
                  <path d="M7 19H19V7" />
                </svg>
              </div>
            </a>
          ))}
        </nav>

        {/* 54-hour indicators */}

        <div
          aria-hidden="true"
          className="mt-3 flex justify-between font-mono text-[0.65rem] uppercase tracking-widest text-white/65"
        >
          <span>Hour 00</span>
          <span>Hour 54</span>
        </div>
      </PageHero>

      {/* Schedule Journey */}

      <ScheduleJourney />

      {/* Compact closing CTA */}

      <section
        aria-label="Schedule note"
        className="bg-void py-12 text-white md:py-16"
      >
        <div className="container-x grid gap-6 md:grid-cols-12 md:items-center">

          {/* Schedule note */}

          <p className="max-w-2xl font-display text-[clamp(1.25rem,2.2vw,2rem)] font-bold leading-tight tracking-[-0.025em] md:col-span-8">
            {schedule.note}
          </p>

          {/* Cylindrical ticket button and FAQ link */}

          <div className="flex flex-col items-start gap-3 md:col-span-4 md:items-end">
            <TicketButton
              label="GET YOUR TICKET"
              size="md"
              shape="pill"
              source="schedule"
            />

            <Link
              href="/faqs"
              className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-white/60 underline-offset-4 transition-colors duration-300 hover:text-green hover:underline"
            >
              Questions? Read the FAQs →
            </Link>
          </div>

        </div>
      </section>
    </>
  );
}
