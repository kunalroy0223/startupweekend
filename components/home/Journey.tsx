"use client";

import { useEffect, useRef } from "react";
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

// Each stage borrows the next stage's colour on interaction. The original
// panel colours remain dominant, including on touch screens.
const handoffTone = [
  "[--handoff-tone:#39c463]",
  "[--handoff-tone:#DCE7F2]",
  "[--handoff-tone:#8298ab]",
  "[--handoff-tone:#b9ecc8]",
  "[--handoff-tone:#f0efe9]",
];

type JourneyStepProps = {
  step: (typeof home.about.journey)[number];
  index: number;
};

/**
 * The interactions are decorative, not navigation. Natural pointer events
 * leave the native swipe/scroll gestures untouched. Hover loops until the
 * pointer leaves; an intentional touch tap plays a single cycle.
 */
function JourneyStep({ step, index }: JourneyStepProps) {
  const card = useRef<HTMLLIElement>(null);
  const illustration = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | null>(null);
  const press = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const Glyph = journeyGlyphs[index];
  const isLearn = step.word.toLowerCase() === "learn";

  const resetLook = () => {
    illustration.current?.style.setProperty("--look-x", "0px");
    illustration.current?.style.setProperty("--look-y", "0px");
  };

  const lookAt = (x: number, y: number) => {
    if (!isLearn || !illustration.current) return;
    const box = illustration.current.getBoundingClientRect();
    if (!box.width || !box.height) return;

    // Work in the original 120×120 SVG coordinate system, independently of
    // the responsive illustration size. The pupil stays within its iris.
    const dx = ((x - box.left) / box.width) * 120 - 62;
    const dy = ((y - box.top) / box.height) * 120 - 61;
    const magnitude = Math.hypot(dx, dy);
    const offset = Math.min(8, magnitude * 0.18);
    const factor = magnitude > 0 ? offset / magnitude : 0;
    illustration.current.style.setProperty("--look-x", `${dx * factor}px`);
    illustration.current.style.setProperty("--look-y", `${dy * factor}px`);
  };

  const play = (resetAfter = false) => {
    const el = card.current;
    if (!el) return;
    if (timer.current !== null) window.clearTimeout(timer.current);

    // Removing the flag and committing its style once makes quick repeated
    // taps replay the finite animation without remounting an illustration.
    el.removeAttribute("data-playing");
    void el.offsetWidth;
    el.dataset.playing = "true";

    timer.current = window.setTimeout(() => {
      el.removeAttribute("data-playing");
      if (resetAfter) resetLook();
      timer.current = null;
    }, 1250);
  };

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  return (
    <li
      ref={card}
      data-journey-kind={step.word.toLowerCase()}
      className={cn(
        "journey-step relative flex min-w-0",
        "min-h-[15rem] md:min-h-[18rem] lg:min-h-[clamp(18rem,38svh,24rem)]",
        "md:shrink-0 md:grow-0 md:basis-[calc((100%_-_1.75rem)/2)] md:snap-start xl:basis-[calc((100%_-_4rem)/3)]",
      )}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse" || (e.pointerType === "pen" && e.buttons === 0)) {
          if (timer.current !== null) {
            window.clearTimeout(timer.current);
            timer.current = null;
          }
          card.current?.removeAttribute("data-playing");
          if (card.current) card.current.dataset.hovered = "true";
          lookAt(e.clientX, e.clientY);
        }
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        press.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      }}
      onPointerMove={(e) => {
        const start = press.current;
        if (start?.id === e.pointerId &&
          Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) {
          start.moved = true;
        }

        if (e.pointerType === "mouse" || (e.pointerType === "pen" && e.buttons === 0)) {
          lookAt(e.clientX, e.clientY);
        }
      }}
      onPointerUp={(e) => {
        const start = press.current;
        if (start?.id !== e.pointerId) return;
        press.current = null;

        // A tap, not a drag or swipe. No preventDefault or pointer capture.
        if (!start.moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) <= 10) {
          lookAt(e.clientX, e.clientY);
          if (card.current?.dataset.hovered !== "true") {
            play(e.pointerType !== "mouse");
          }
        }
      }}
      onPointerCancel={(e) => {
        press.current = null;
        if (e.pointerType !== "touch") card.current?.removeAttribute("data-hovered");
        resetLook();
      }}
      onPointerLeave={(e) => {
        press.current = null;
        if (e.pointerType === "mouse" || e.pointerType === "pen") {
          card.current?.removeAttribute("data-hovered");
          resetLook();
        }
      }}
    >
      <div
        className={cn(
          "journey-surface relative isolate flex min-w-0 flex-1 flex-col justify-between gap-6 overflow-hidden rounded-xl p-5 sm:p-6 lg:p-7",
          panelTone[index],
          handoffTone[index],
        )}
      >
        <span ref={illustration} className="journey-glyph relative z-10 ml-auto block shrink-0">
          <Glyph className="size-[4.5rem] md:size-24 xl:size-28" />
        </span>
        <div className="journey-caption relative z-10">
          <p className="journey-word break-words font-display text-[clamp(2rem,3.2vw,3.4rem)] font-extrabold leading-[1.05] tracking-[-0.045em]">
            {step.word}
          </p>
          <p className="mt-2 min-h-[2.8em] text-base font-medium leading-[1.4] md:text-lg">
            {step.line}
          </p>
        </div>
      </div>

      {/* A short, curved relay wire, with both ports safely inside the gap.
          Each successive wire turns the opposite way. Its solid guide never
          enters a card; the illuminated segment travels along the same path. */}
      {index < home.about.journey.length - 1 && (
        <span
          aria-hidden="true"
          className="journey-connector pointer-events-none absolute left-1/2 top-full h-6 w-7 -translate-x-1/2 overflow-hidden md:left-full md:top-1/2 md:h-7 md:w-7 md:translate-x-0 md:-translate-y-1/2 xl:w-8"
        >
          <svg viewBox="0 0 32 28" preserveAspectRatio="none" fill="none" className="journey-wire">
            <g transform={index % 2 ? "translate(0 28) scale(1 -1)" : undefined}>
              <path
                className="journey-wire-base"
                d="M3 7 C14 7 18 21 29 21"
                strokeWidth="1.25"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                className="journey-wire-signal"
                d="M3 7 C14 7 18 21 29 21"
                pathLength="100"
                strokeDasharray="13 120"
                strokeDashoffset="13"
                strokeWidth="2.2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <circle className="journey-wire-port" cx="3" cy="7" r="1.8" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <circle className="journey-wire-port journey-wire-receiver" cx="29" cy="21" r="1.8" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            </g>
          </svg>
        </span>
      )}
    </li>
  );
}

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
        <ol
          ref={track}
          data-journey-track
          className="relative grid auto-rows-fr gap-6 md:flex md:items-stretch md:gap-7 xl:gap-8"
        >
          {home.about.journey.map((step, i) => (
            <JourneyStep key={step.word} step={step} index={i} />
          ))}
        </ol>
      </div>

      <style>{`
        /* Subtle typography response, without additional background shapes. */
        [data-journey-track] .journey-caption {
          transition: transform 400ms cubic-bezier(.2,.75,.22,1);
        }
        [data-journey-track] .journey-word {
          text-shadow: 0 0 0 transparent;
          transition: text-shadow 320ms ease;
        }
        [data-journey-track] .journey-step:is([data-hovered="true"],[data-playing="true"]) .journey-caption {
          transform: translateX(3px);
        }
        [data-journey-track] .journey-step:is([data-hovered="true"],[data-playing="true"]) .journey-word {
          text-shadow: 2px 2px 0 var(--handoff-tone);
        }

        /* Directional relay cable: a solid curved path with two miniature
           terminals, rotated on phones. All pixels stay in the gap. */
        [data-journey-track] .journey-wire {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 1.5rem;
          height: 1.75rem;
          overflow: hidden;
          transform: translate(-50%,-50%) rotate(90deg);
        }
        [data-journey-track] .journey-wire-base {
          stroke: #39c463;
          opacity: .68;
          transition: opacity 180ms ease;
        }
        [data-journey-track] .journey-wire-port {
          stroke: #39c463;
          fill: #080b08;
          transition: fill 180ms ease;
        }
        [data-journey-track] .journey-wire-signal {
          stroke: #baffcb;
          opacity: 0;
        }
        [data-journey-track] .journey-step:is([data-hovered="true"],[data-playing="true"]) .journey-wire-base,
        [data-journey-track] .journey-step:has(+ .journey-step:last-child:is([data-hovered="true"],[data-playing="true"])) .journey-wire-base {
          opacity: 1;
        }
        [data-journey-track] .journey-step:is([data-hovered="true"],[data-playing="true"]) .journey-wire-signal,
        [data-journey-track] .journey-step:has(+ .journey-step:last-child:is([data-hovered="true"],[data-playing="true"])) .journey-wire-signal {
          animation: journey-wire-send 1250ms linear both;
        }
        [data-journey-track] .journey-step:is([data-hovered="true"],[data-playing="true"]) .journey-wire-receiver,
        [data-journey-track] .journey-step:has(+ .journey-step:last-child:is([data-hovered="true"],[data-playing="true"])) .journey-wire-receiver {
          animation: journey-wire-receive 1250ms ease both;
        }
        @keyframes journey-wire-send {
          0%,24% { stroke-dashoffset: 13; opacity: 0; }
          30% { opacity: 1; }
          64% { opacity: 1; }
          69%,100% { stroke-dashoffset: -100; opacity: 0; }
        }
        @keyframes journey-wire-receive {
          0%,60%,89%,100% { fill: #080b08; }
          72% { fill: #baffcb; }
        }
        @media (min-width: 768px) {
          [data-journey-track] .journey-wire {
            width: 100%;
            height: 100%;
            transform: translate(-50%,-50%);
          }
        }

        /* A different gesture for each existing SVG illustration. */
        [data-journey-track] [data-journey-part] {
          transform-box: view-box;
        }

        /* PITCH — sequential sound waves travel out of the megaphone. */
        [data-journey-track] .journey-step:is([data-hovered="true"],[data-playing="true"]) [data-journey-part="pitch-wave-inner"] {
          animation: journey-pitch-wave 820ms ease-out both;
        }
        [data-journey-track] .journey-step:is([data-hovered="true"],[data-playing="true"]) [data-journey-part="pitch-wave-outer"] {
          animation: journey-pitch-wave 820ms ease-out 120ms both;
        }
        @keyframes journey-pitch-wave {
          0%, 100% { transform: translateX(0); opacity: 1; }
          16% { transform: translateX(-2px); opacity: .18; }
          43% { transform: translateX(2px); opacity: 1; }
          73% { transform: translateX(7px); opacity: .08; }
          74% { transform: translateX(-2px); opacity: .08; }
        }

        /* CONNECT — the two characters pull together and the link reconnects. */
        [data-journey-track] .journey-step:is([data-hovered="true"],[data-playing="true"]) [data-journey-part="connect-left"] {
          animation: journey-connect-left 900ms cubic-bezier(.3,.7,.15,1) both;
        }
        [data-journey-track] .journey-step:is([data-hovered="true"],[data-playing="true"]) [data-journey-part="connect-right"] {
          animation: journey-connect-right 900ms cubic-bezier(.3,.7,.15,1) both;
        }
        [data-journey-track] .journey-step:is([data-hovered="true"],[data-playing="true"]) [data-journey-part="connect-link"] {
          animation: journey-connect-link 900ms ease both;
        }
        @keyframes journey-connect-left {
          0%,100% { transform: translateX(0); }
          23% { transform: translateX(-7px); }
          57% { transform: translateX(5px); }
          78% { transform: translateX(-1px); }
        }
        @keyframes journey-connect-right {
          0%,100% { transform: translateX(0); }
          23% { transform: translateX(7px); }
          57% { transform: translateX(-5px); }
          78% { transform: translateX(1px); }
        }
        @keyframes journey-connect-link {
          0%,100% { opacity: 1; }
          24% { opacity: 0; }
          53% { opacity: 0; }
          60% { opacity: 1; }
        }

        /* BUILD — the upper block rises, lands, and settles on the base. */
        [data-journey-track] .journey-step:is([data-hovered="true"],[data-playing="true"]) [data-journey-part="build-upper"] {
          animation: journey-stack 960ms cubic-bezier(.28,.65,.3,1) both;
        }
        [data-journey-track] .journey-step:is([data-hovered="true"],[data-playing="true"]) [data-journey-part="build-base"] {
          animation: journey-stack-base 960ms ease both;
        }
        [data-journey-track] .journey-step:is([data-hovered="true"],[data-playing="true"]) [data-journey-part="build-sparks"] {
          transform-origin: 91px 23px;
          animation: journey-stack-sparks 960ms ease both;
        }
        @keyframes journey-stack {
          0%,100% { transform: translateY(0); }
          30% { transform: translateY(-17px); }
          45% { transform: translateY(-17px); }
          65% { transform: translateY(2px); }
          78% { transform: translateY(-3px); }
        }
        @keyframes journey-stack-base {
          0%,57%,100% { transform: translateY(0); }
          65% { transform: translateY(2px); }
          80% { transform: translateY(0); }
        }
        @keyframes journey-stack-sparks {
          0%,100% { transform: scale(1); opacity: 1; }
          30%,52% { transform: scale(.6); opacity: .1; }
          68% { transform: scale(1.22); opacity: 1; }
        }

        /* LEARN — the eye follows the mouse, or looks toward a tapped point. */
        [data-journey-track] [data-journey-part="learn-pupil"] {
          transform: translate(var(--look-x,0px),var(--look-y,0px));
          transition: transform 180ms cubic-bezier(.2,.7,.25,1);
        }
        [data-journey-track] .journey-step:is([data-hovered="true"],[data-playing="true"]) [data-journey-part="learn-rays"] {
          transform-origin: 60px 24px;
          animation: journey-insight 850ms ease both;
        }
        @keyframes journey-insight {
          0%,100% { transform: scale(1); opacity: 1; }
          25% { transform: scale(.75); opacity: .3; }
          60% { transform: scale(1.15); opacity: 1; }
        }

        /* PRESENT — brighten the stage and sweep the spotlight over it. */
        [data-journey-track] .journey-step:is([data-hovered="true"],[data-playing="true"]) [data-journey-part="present-beam"] {
          transform-origin: 60px 14px;
          animation: journey-spotlight 1100ms cubic-bezier(.3,.7,.2,1) both;
        }
        [data-journey-track] .journey-step:is([data-hovered="true"],[data-playing="true"]) [data-journey-part="present-stage"] {
          animation: journey-stage-light 1100ms ease both;
        }
        @keyframes journey-spotlight {
          0%,100% { transform: rotate(0) scaleX(1); opacity: .9; fill: var(--g-alt); }
          15% { transform: rotate(-5deg) scaleX(.65); opacity: .45; }
          45% { transform: rotate(5deg) scaleX(1.08); opacity: 1; fill: #efffe9; }
          72% { transform: rotate(-3deg) scaleX(1.06); opacity: 1; fill: #efffe9; }
        }
        @keyframes journey-stage-light {
          0%,100% { fill: var(--g-fill); }
          40%,70% { fill: #85e9a0; }
        }

        /* Hover repeats every illustration gesture and its relay pulse.
           This also works with a mouse connected to a tablet. Touch-only
           interactions still use the single-cycle data-playing state. */
        [data-journey-track] .journey-step[data-hovered="true"] [data-journey-part],
        [data-journey-track] .journey-step[data-hovered="true"] .journey-wire-signal,
        [data-journey-track] .journey-step[data-hovered="true"] .journey-wire-receiver,
        [data-journey-track] .journey-step:has(+ .journey-step:last-child[data-hovered="true"]) .journey-wire-signal,
        [data-journey-track] .journey-step:has(+ .journey-step:last-child[data-hovered="true"]) .journey-wire-receiver {
          animation-iteration-count: infinite;
        }

        /* A reduced-motion visitor gets the still art and solid links. */
        @media (prefers-reduced-motion: reduce) {
          [data-journey-track] [data-journey-part],
          [data-journey-track] .journey-wire-base,
          [data-journey-track] .journey-wire-signal,
          [data-journey-track] .journey-wire-port,
          [data-journey-track] .journey-caption,
          [data-journey-track] .journey-word {
            animation: none !important;
            transition: none !important;
          }
          [data-journey-track] [data-journey-part="learn-pupil"],
          [data-journey-track] .journey-step:is([data-hovered="true"],[data-playing="true"]) .journey-caption {
            transform: none;
          }
        }
      `}</style>
    </div>
  );
}
