"use client";

import { useRef } from "react";
import { schedule } from "@/lib/content";
import { getGsap } from "@/lib/gsap";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import {
  GlyphPitch,
  GlyphBuild,
  GlyphPresent,
  Spark,
} from "@/components/illustrations/Glyphs";
import { cn } from "@/lib/cn";

type Day = (typeof schedule.days)[number];

type DayTone = "green" | "blue" | "slate";

/* Day header */

function DayHeader({
  day,
  tone,
}: {
  day: Day;
  tone: DayTone;
}) {
  return (
    <header className="relative grid gap-4 md:grid-cols-12 md:items-end">
      <p
        aria-hidden="true"
        data-daynum
        className={cn(
          "pointer-events-none font-display text-[clamp(7rem,22.4vw,21rem)] font-extrabold leading-[0.75] tracking-[-0.08em] md:col-span-6",
          tone === "green" &&
            "text-white [text-shadow:6px_8px_0_#000]",
          tone === "blue" &&
            "text-void",
          tone === "slate" &&
            "text-white [text-shadow:6px_8px_0_#000]"
        )}
      >
        {day.num}
      </p>

      <div className="md:col-span-6 md:pb-4">
        <p className="eyebrow text-void">
          DAY {day.num} — {day.label}
        </p>

        <h2
          id={`${day.id}-title`}
          className="mt-3 font-display text-[clamp(1.85rem,3.5vw,3rem)] font-extrabold leading-[0.98] tracking-[-0.045em]"
        >
          <time dateTime={day.iso}>
            {day.weekday}, {day.date}
          </time>
        </h2>

        <p className="mt-3 font-display text-[clamp(1.15rem,2vw,1.65rem)] font-semibold leading-tight tracking-tight">
          {day.tagline}
        </p>
      </div>
    </header>
  );
}

/* Day milestone */

function Milestone({
  text,
  tone,
}: {
  text: string;
  tone: DayTone;
}) {
  return (
    <div
      className={cn(
        "relative mt-8 inline-flex max-w-xl -rotate-2 flex-col gap-2 p-5 md:mt-10 md:p-6",
        tone === "green" &&
          "bg-void text-white shadow-[7px_8px_0_#fff]",
        tone === "blue" &&
          "bg-void text-white shadow-[7px_8px_0_#39c463]",
        tone === "slate" &&
          "bg-void text-white shadow-[7px_8px_0_#DCE7F2]"
      )}
    >
      <p className="eyebrow flex items-center gap-2 text-green">
        <Spark className="size-3" />
        THE DAY&apos;S MILESTONE
      </p>

      <p className="font-display text-[clamp(1.35rem,2.55vw,2.25rem)] font-extrabold leading-[1] tracking-tight">
        {text}
      </p>
    </div>
  );
}

export function ScheduleJourney() {
  const ref = useRef<HTMLDivElement>(null);
  const [fri, sat, sun] = schedule.days;

  /* Scroll animations */

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;

    if (
      !el ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const { gsap } = getGsap();

    const ctx = gsap.context(() => {
      gsap.utils
        .toArray<HTMLElement>("[data-daynum]")
        .forEach((n) => {
          gsap.fromTo(
            n,
            {
              yPercent: 30,
              rotate: -6,
            },
            {
              yPercent: -10,
              rotate: 0,
              ease: "none",
              scrollTrigger: {
                trigger: n,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        });

      gsap.utils
        .toArray<HTMLElement>("[data-item]")
        .forEach((it, i) => {
          gsap.from(it, {
            y: 50,
            opacity: 0,
            rotate: i % 2 ? 3 : -3,
            duration: 0.9,
            ease: "expo.out",
            scrollTrigger: {
              trigger: it,
              start: "top 90%",
            },
          });
        });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="relative">

      {/* DAY 01 — Speech bubbles on green */}

      <section
        id={fri.id}
        aria-labelledby={`${fri.id}-title`}
        className="on-green relative scroll-mt-24 overflow-hidden bg-green py-12 text-void md:py-16"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(0,0,0,0.45)_1px,transparent_1px)] [background-size:24px_24px]"
        />

        <div className="container-x relative">
          <DayHeader day={fri} tone="green" />

          <div className="mt-8 grid gap-6 md:grid-cols-12">

            <GlyphPitch className="hidden size-40 [--g-shadow:#f0efe9] md:col-span-3 md:block lg:size-56" />

            <ul className="flex flex-col gap-3 md:col-span-7 md:col-start-4">
              {fri.items.map((it, i) => (
                <li
                  key={it}
                  data-item
                  className={cn(
                    "w-fit max-w-full px-6 py-3 font-display text-[clamp(1.05rem,1.95vw,1.8rem)] font-bold leading-tight",
                    i % 2
                      ? "self-end rounded-[28px_28px_6px_28px] bg-void text-white shadow-[5px_6px_0_#f0efe9]"
                      : "rounded-[28px_28px_28px_6px] bg-paper text-void shadow-[5px_6px_0_#000]"
                  )}
                >
                  {it}
                </li>
              ))}
            </ul>
          </div>

          <Milestone
            text={fri.milestone}
            tone="green"
          />
        </div>
      </section>

      {/* DAY 02 — Building blocks on ice blue */}

      <section
        id={sat.id}
        aria-labelledby={`${sat.id}-title`}
        className="relative scroll-mt-24 overflow-hidden bg-[#DCE7F2] py-12 text-void md:py-16"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-70 [background-image:linear-gradient(rgba(130,152,171,0.35)_1px,transparent_1px),linear-gradient(90deg,rgba(130,152,171,0.35)_1px,transparent_1px)] [background-size:48px_48px]"
        />

        <div className="container-x relative">
          <DayHeader day={sat} tone="blue" />

          <ul className="mt-8 flex flex-wrap items-end gap-3">
            {sat.items.map((it, i) => (
              <li
                key={it}
                data-item
                className={cn(
                  "border-2 border-void px-5 py-4 font-display text-[clamp(1rem,1.65vw,1.65rem)] font-extrabold leading-tight tracking-tight shadow-[6px_6px_0_#000] md:px-6 md:py-6",

                  [
                    "bg-green",
                    "bg-white",
                    "bg-slate",
                    "bg-void text-white",
                    "bg-green",
                    "bg-white",
                  ][i],

                  [
                    "md:basis-[38%]",
                    "md:basis-[28%]",
                    "md:basis-[26%]",
                    "md:basis-[30%]",
                    "md:basis-[40%]",
                    "md:basis-[22%]",
                  ][i],

                  i % 3 === 1 && "md:mb-4"
                )}
              >
                <span className="mb-2 block font-mono text-xs font-normal tracking-widest opacity-80">
                  BLOCK {String(i + 1).padStart(2, "0")}
                </span>

                {it}
              </li>
            ))}
          </ul>

          <div className="flex items-end justify-between gap-6">
            <Milestone
              text={sat.milestone}
              tone="blue"
            />

            <GlyphBuild className="hidden size-40 md:block lg:size-52" />
          </div>
        </div>
      </section>

      {/* DAY 03 — Receipt on slate */}

      <section
        id={sun.id}
        aria-labelledby={`${sun.id}-title`}
        className="relative scroll-mt-24 overflow-hidden bg-slate py-12 text-void md:py-16"
      >
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-0 h-full w-[70vw] -translate-x-1/2 [background:radial-gradient(ellipse_at_top,rgba(255,255,255,0.45),transparent_65%)]"
        />

        <div className="container-x relative">
          <DayHeader day={sun} tone="slate" />

          {/* Additional clearance for the animated day number */}

          <div className="mt-16 grid items-start gap-6 md:mt-24 md:grid-cols-12">

            <div className="min-w-0 md:col-span-6 md:col-start-2 [filter:drop-shadow(10px_12px_0_#000)]">
              <div
                className="rotate-[1.5deg] bg-white px-6 pb-10 pt-6 font-mono text-void md:px-8"
                style={{
                  clipPath:
                    "polygon(0 0,100% 0,100% calc(100% - 12px),95% 100%,90% calc(100% - 12px),85% 100%,80% calc(100% - 12px),75% 100%,70% calc(100% - 12px),65% 100%,60% calc(100% - 12px),55% 100%,50% calc(100% - 12px),45% 100%,40% calc(100% - 12px),35% 100%,30% calc(100% - 12px),25% 100%,20% calc(100% - 12px),15% 100%,10% calc(100% - 12px),5% 100%,0 calc(100% - 12px))",
                }}
              >
                <p className="text-center text-xs uppercase tracking-[0.3em]">
                  Day 03 · {sun.weekday}
                </p>

                <p className="mt-1 text-center font-display text-xl font-extrabold uppercase">
                  Show the receipts
                </p>

                <p
                  aria-hidden="true"
                  className="my-3 overflow-hidden whitespace-nowrap text-xs tracking-widest text-void/70"
                >
                  {"- ".repeat(80)}
                </p>

                <ol className="space-y-3">
                  {sun.items.map((it, i) => (
                    <li
                      key={it}
                      data-item
                      className="flex min-w-0 items-baseline gap-3 text-sm md:text-base"
                    >
                      <span className="text-void/70">
                        {String(i + 1).padStart(2, "0")}
                      </span>

                      <span className="font-semibold">
                        {it}
                      </span>

                      <span
                        aria-hidden="true"
                        className="flex-1 translate-y-[-4px] border-b-2 border-dotted border-void/30"
                      />

                      <span
                        aria-hidden="true"
                        className="text-green-ink"
                      >
                        ✓
                      </span>
                    </li>
                  ))}
                </ol>

                <p
                  aria-hidden="true"
                  className="my-3 overflow-hidden whitespace-nowrap text-xs tracking-widest text-void/70"
                >
                  {"= ".repeat(80)}
                </p>

                <p className="text-xs uppercase tracking-[0.2em] text-void/60">
                  The day&apos;s milestone
                </p>

                <p className="mt-1 font-display text-xl font-extrabold leading-tight md:text-2xl">
                  {sun.milestone}
                </p>
              </div>
            </div>

            <div className="md:col-span-4 md:col-start-9 md:pt-12">
              <GlyphPresent className="size-48 md:size-64" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}