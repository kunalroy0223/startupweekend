"use client";

import { useEffect, useRef, useState } from "react";
import { home } from "@/lib/content";
import { SplitReveal } from "@/components/animation/SplitReveal";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { aiGlyphs, Spark } from "@/components/illustrations/Glyphs";
import { TokenField } from "./TokenField";
import { PromptLog } from "./PromptLog";

type AIArea = (typeof home.ai.areas)[number];

/** Hover/focus on desktop, brief activation on a tap on touchscreens. */
function AIAreaCard({ area, index }: { area: AIArea; index: number }) {
  const Glyph = aiGlyphs[index];
  const [active, setActive] = useState(false);
  const timer = useRef<number | null>(null);
  const press = useRef<{ id: number; x: number; y: number } | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <li
      tabIndex={0}
      data-active={active}
      className="group flex min-w-0 flex-col items-start gap-4 rounded-2xl bg-paper p-6 text-void shadow-md shadow-black/10 transition-colors duration-300 hover:bg-void hover:text-white focus-visible:bg-void focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-4 data-[active=true]:bg-void data-[active=true]:text-white motion-reduce:transition-none sm:p-7 lg:flex-row lg:gap-6 lg:p-8"
      onPointerDown={(event) => {
        if (
          event.pointerType !== "mouse" &&
          event.isPrimary &&
          event.button === 0
        ) {
          press.current = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
          };
        }
      }}
      onPointerMove={(event) => {
        const start = press.current;
        if (
          start?.id === event.pointerId &&
          Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10
        ) {
          press.current = null;
        }
      }}
      onPointerUp={(event) => {
        const start = press.current;
        press.current = null;

        if (
          start?.id !== event.pointerId ||
          Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10
        ) {
          return;
        }

        if (timer.current !== null) window.clearTimeout(timer.current);
        setActive(true);
        timer.current = window.setTimeout(() => {
          setActive(false);
          timer.current = null;
        }, 1500);
      }}
      onPointerCancel={() => { press.current = null; }}
      onPointerLeave={() => { press.current = null; }}
    >
      <Glyph className="size-16 shrink-0 transition-transform duration-300 motion-safe:group-hover:-rotate-6 motion-safe:group-focus-visible:-rotate-6 motion-safe:group-data-[active=true]:-rotate-6 motion-reduce:transition-none md:size-20" />

      <div className="min-w-0">
        <h4 className="font-display text-[clamp(1.35rem,2.2vw,2rem)] font-extrabold leading-tight tracking-tight">
          {area.title}
        </h4>

        <p className="mt-2 max-w-[40ch] text-sm leading-relaxed opacity-85 md:text-base">
          {area.line}
        </p>
      </div>
    </li>
  );
}

export function AIEdition() {
  const ai = home.ai;

  return (
    <section
      aria-labelledby="ai-title"
      className="on-green relative overflow-hidden bg-green py-14 text-void md:py-24"
    >
      <div className="container-x relative">
        <Eyebrow className="text-void" spark={false}>
          {ai.eyebrow}
        </Eyebrow>

        <div className="mt-5 grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-8">
            <h2
              id="ai-title"
              className="font-display text-[clamp(1.85rem,4.35vw,4.85rem)] font-extrabold leading-[0.98] tracking-[-0.05em]"
            >
              <SplitReveal text="Don't just use AI." />

              <br />

              <span className="text-white [text-shadow:0_2px_8px_rgba(0,0,0,0.35)]">
                <SplitReveal
                  text="Build with it."
                  delay={250}
                />
              </span>
            </h2>

            <p className="mt-6 max-w-2xl text-lg font-medium leading-relaxed md:mt-8 md:text-xl">
              {ai.body}
            </p>
          </div>

          {/* Interactive token field */}

          <div className="min-w-0 lg:col-span-4">
            <div className="h-56 overflow-hidden rounded-2xl bg-void shadow-lg shadow-black/15 sm:h-64 lg:h-72">
              <TokenField className="block h-full w-full touch-none select-none" />
            </div>

            {/* Device-aware instructions */}

            <p
              className="mt-2 text-right font-mono text-[0.65rem] uppercase tracking-[0.18em] text-void"
              aria-hidden="true"
            >
              <span className="[@media(pointer:coarse)]:hidden">
                move to compute
              </span>

              <span className="hidden [@media(pointer:coarse)]:inline">
                touch &amp; hold to compute
              </span>
            </p>
          </div>
        </div>

        <h3 className="mt-12 font-mono text-sm font-semibold uppercase tracking-[0.2em] md:mt-16">
          {ai.areasTitle}
        </h3>

        <ul className="mt-5 grid auto-rows-fr grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6">
          {ai.areas.map((area, index) => (
            <AIAreaCard key={area.title} area={area} index={index} />
          ))}
        </ul>

        <p className="mt-5 text-sm italic md:text-right">
          {ai.disclaimer}
        </p>

        <div className="mt-12 grid items-start gap-6 md:mt-16 lg:grid-cols-12 lg:gap-8">
          <h3 className="font-display text-[clamp(2rem,4vw,3.75rem)] font-extrabold leading-[1.02] tracking-tight lg:col-span-4">
            {ai.startTitle}
          </h3>

          <div className="min-w-0 lg:col-span-8">
            <PromptLog items={ai.starts} />
          </div>
        </div>

        <p className="mt-10 flex max-w-3xl items-start gap-3 font-display text-xl font-bold leading-tight md:ml-auto md:mt-12 md:text-2xl">
          <Spark className="mt-1 size-5 shrink-0 md:size-6" />

          {ai.noExpertise}
        </p>
      </div>
    </section>
  );
}
