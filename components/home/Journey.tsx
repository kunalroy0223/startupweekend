"use client";

import { useRef } from "react";
import { home } from "@/lib/content";
import { getGsap } from "@/lib/gsap";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { journeyGlyphs } from "@/components/illustrations/Glyphs";
import { cn } from "@/lib/cn";

const panelTone = [
  "bg-paper text-void [--g-shadow:#39c463] [--g-alt:#f0efe9]",
  "bg-green text-void on-green",
  "bg-[#DCE7F2] text-void",
  "bg-slate text-void",
  "bg-green-soft text-void [--g-shadow:#39c463]",
];

/**
 * Desktop: one horizontal, scroll-linked transform with card-aligned resting
 * positions. Tablet/short screens: native horizontal scrolling and snap.
 * Mobile: equal-height cards stacked vertically. No pin with reduced motion.
 */
export function Journey() {
  const wrap = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = wrap.current;
    const view = viewport.current;
    const tr = track.current;
    if (!el || !view || !tr) return;

    const { gsap } = getGsap();
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (min-height: 680px) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      view.scrollLeft = 0;
      view.dataset.pinned = "true";
      view.tabIndex = -1;

      const distance = () => Math.max(0, tr.scrollWidth - view.clientWidth);
      const snapToCard = (progress: number) => {
        const max = distance();
        if (!max) return 0;
        const stops = Array.from(tr.children, (card) =>
          Math.min(max, (card as HTMLElement).offsetLeft) / max
        );
        return gsap.utils.snap([0, ...stops, 1], progress);
      };

      gsap.to(tr, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: () => `top ${Math.max(88, Math.round((window.innerHeight - el.offsetHeight) / 2))}px`,
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.4,
          snap: {
            snapTo: snapToCard,
            duration: { min: 0.15, max: 0.35 },
            delay: 0.15,
            inertia: false,
          },
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });

      return () => {
        delete view.dataset.pinned;
        view.tabIndex = 0;
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={wrap} className="container-x relative pb-8 md:pb-10">
      <h3 id="journey-title" className="mb-5 font-display text-[clamp(1.4rem,2.8vw,2.66rem)] font-extrabold tracking-tight md:mb-7">
        {home.about.journeyTitle}
      </h3>

      <div
        ref={viewport}
        role="region"
        aria-labelledby="journey-title"
        tabIndex={0}
        data-lenis-prevent-horizontal
        className="relative rounded-xl md:overflow-x-auto md:overscroll-x-contain md:snap-x md:snap-mandatory data-[pinned=true]:overflow-clip data-[pinned=true]:snap-none"
      >
        <ol ref={track} data-journey-track className="relative grid auto-rows-fr gap-4 md:flex md:items-stretch md:gap-5 xl:gap-6">
          {home.about.journey.map((step, i) => {
            const Glyph = journeyGlyphs[i];
            return (
              <li
                key={step.word}
                className={cn(
                  "group/step flex min-w-0 flex-col justify-between gap-6 rounded-xl p-5 sm:p-6 lg:p-7",
                  "min-h-[15rem] md:min-h-[18rem] lg:min-h-[clamp(18rem,38svh,24rem)]",
                  "md:shrink-0 md:grow-0 md:basis-[calc((100%_-_1.25rem)/2)] md:snap-start xl:basis-[calc((100%_-_3rem)/3)]",
                  panelTone[i],
                )}
              >
                <span className="ml-auto block shrink-0 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover/step:-translate-y-1">
                  <Glyph className="size-[4.5rem] md:size-24 xl:size-28" />
                </span>
                <div>
                  <p className="break-words font-display text-[clamp(2rem,3.2vw,3.4rem)] font-extrabold leading-[1.05] tracking-[-0.045em]">
                    {step.word}
                  </p>
                  <p className="mt-2 min-h-[2.8em] text-base font-medium leading-[1.4] md:text-lg">
                    {step.line}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
