"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";
import { home } from "@/lib/content";
import { event, venue } from "@/lib/site";
import { getGsap } from "@/lib/gsap";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import Link from "next/link";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { IconPin } from "@/components/ui/Icons";
import { AssociationBadge } from "@/components/ui/AssociationBadge";

/** Decorative "group chat" fragments — the ideas the hero pulls into the build. */
const bubbles = [
  { text: "ok but what if we actually built this?", x: "0%", y: "-5rem", r: -6, dx: -5, tone: "paper", side: "l" },
  { text: "saved to notes, again", x: "max(55%, 16rem)", y: "-4.65rem", r: -2, dx: 6, tone: "slate", side: "l" },
  { text: "someone should make an app for this", x: "calc(100% + clamp(1.25rem, 3vw, 2.5rem))", y: "-1.25rem", r: 5, dx: 6, tone: "green", side: "r" },
  { text: "who's in?", x: "calc(100% + clamp(1.25rem, 3vw, 3rem))", y: "calc(100% + 1.5rem)", r: 7, dx: -5, tone: "paper", side: "r" },
] as const;

const bubbleTone = {
  paper: "bg-paper text-void",
  green: "bg-green text-void",
  slate: "bg-slate text-void",
};

/** Independent drifting particles with local pointer repulsion. */
function HeroParticles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.closest("section");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !hero) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, frame = 0, last = 0;
    let visible = false;
    let pointer: { x: number; y: number } | null = null;
    const particle = () => ({
      x: Math.random() * width, y: Math.random() * height,
      dx: 0, dy: 0, speed: 8 + Math.random() * 20,
      phase: Math.random() * Math.PI * 2, size: 0.9 + Math.random() ** 3 * 2,
    });
    let dots: ReturnType<typeof particle>[] = [];

    function draw(c: CanvasRenderingContext2D, time: number, dt: number) {
      c.clearRect(0, 0, width, height);
      c.fillStyle = "#39ec80";
      const radius = Math.min(150, width * 0.28);
      const ease = 1 - Math.exp(-dt * 9);
      for (const dot of dots) {
        const wave = Math.sin(time * 1.4 + dot.phase);
        dot.y -= dot.speed * dt;
        dot.x += (wave * 8 + Math.cos(dot.phase) * 6) * dt;
        if (dot.y < -3) dot.y += height + 6;
        if (dot.x < -3) dot.x += width + 6;
        if (dot.x > width + 3) dot.x -= width + 6;

        const x = pointer ? dot.x - pointer.x : 0;
        const y = pointer ? dot.y - pointer.y : 0;
        const dist = pointer ? Math.sqrt(x * x + y * y) : radius;
        const near = Math.max(0, 1 - dist / radius);
        const push = near * near * 42 / Math.max(1, dist);
        dot.dx += (x * push - dot.dx) * ease;
        dot.dy += (y * push - dot.dy) * ease;
        c.globalAlpha = Math.min(1, 0.18 + wave * 0.10 + (dot.size - 0.9) * 0.20 + near * 0.65);
        c.fillRect(dot.x + dot.dx, dot.y + dot.dy, dot.size, dot.size);
      }
    }

    const tick = (now: number) => {
      const elapsed = now - last;
      if (elapsed >= (pointer ? 16 : 32)) {
        last = now;
        draw(ctx, now / 1000, Math.min(elapsed / 1000, 0.05));
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible && !reduce.matches && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const resize = new ResizeObserver(([entry]) => {
      ({ width, height } = entry.contentRect);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.scale(dpr, dpr);
      dots = Array.from({ length: Math.min(640, Math.round(width * height / 2350)) }, particle);
      draw(ctx, 0, 0);
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const move = (event: PointerEvent) => {
      if (reduce.matches) return;
      const bounds = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    };
    const clear = () => { pointer = null; };
    const release = (event: PointerEvent) => { if (event.pointerType !== "mouse") clear(); };
    const events = new AbortController();
    const options = { passive: true, signal: events.signal };
    hero.addEventListener("pointermove", move, options);
    hero.addEventListener("pointerdown", move, options);
    hero.addEventListener("pointerup", release, options);
    hero.addEventListener("pointercancel", clear, options);
    hero.addEventListener("pointerleave", clear, options);
    window.addEventListener("scroll", clear, options);
    reduce.addEventListener("change", sync, options);
    document.addEventListener("visibilitychange", sync, options);
    resize.observe(canvas);
    observer.observe(canvas);
    return () => {
      events.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full" />;
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const live = true;

  // cursor parallax (desktop) — springs feed CSS transforms only
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 20 });
  const sy = useSpring(py, { stiffness: 60, damping: 20 });
  const backX = useTransform(sx, (v) => v * -18);
  const backY = useTransform(sy, (v) => v * -10);
  const frontX = useTransform(sx, (v) => v * 26);
  const frontY = useTransform(sy, (v) => v * 16);


  useEffect(() => {
    const el = root.current;
    if (!el || !window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px.set(e.clientX / window.innerWidth - 0.5);
      py.set(e.clientY / window.innerHeight - 0.5);
    };
    el.addEventListener("pointermove", onMove, { passive: true });
    return () => el.removeEventListener("pointermove", onMove);
  }, [px, py]);

  // Scroll: fade chat fragments as the headline moves out.
  useIsomorphicLayoutEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          scrub: 0.7,
        },
      });
      tl.to("[data-bubble]", { yPercent: -80, scale: 0.7, opacity: 0, rotate: 0, ease: "power2.in", stagger: 0.03 }, 0)
        .to("[data-line='a']", { xPercent: -3, ease: "none" }, 0)
        .to("[data-meta]", { yPercent: -40, opacity: 0, ease: "none" }, 0);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={root}
      aria-labelledby="hero-title"
      className="relative isolate min-h-[100svh] overflow-hidden bg-void text-white"
      data-live={live || undefined}
    >
      {/* environment */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 dot-field-dark opacity-60" />
      <HeroParticles />

      <div className="container-x relative flex min-h-[100svh] flex-col pb-10 md:pb-14 pt-24 md:pt-24">
        {/* top meta */}
        <motion.div
          data-anim
          data-meta
          initial={{ opacity: 0, y: -12 }}
          animate={live ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between"
        >
          <AssociationBadge size="md" />
        </motion.div>

        {/* kinetic headline */}
        <div className="relative my-auto py-6 md:py-14 lg:pt-28 lg:pb-12">
          <div className="relative w-full lg:w-fit max-w-full">
            <div className="relative w-full lg:w-fit max-w-full">
              {/* The glow and dialogues follow the headline rather than the viewport. */}
              <div aria-hidden="true" className="hero-aurora pointer-events-none absolute inset-0 -z-20">
                <style>{`
                  .hero-aurora > span {
                    position: absolute;
                    background: radial-gradient(ellipse closest-side, rgb(57 196 99 / var(--glow)), transparent);
                  }
                  .hero-aurora > span:nth-of-type(1) {
                    inset: -55% auto auto -22%;
                    width: 145%; height: 205%;
                    --glow: .19; --dx: -3%; --dy: 4%; --period: 18s;
                  }
                  .hero-aurora > span:nth-of-type(2) {
                    inset: -10% auto auto 57%;
                    width: 96%; height: 165%;
                    --glow: .16; --dx: 4%; --dy: -4%; --period: 20s;
                  }
                  @media (prefers-reduced-motion: no-preference) {
                    .hero-aurora > span {
                      animation: hero-aurora-drift var(--period) ease-in-out infinite alternate;
                    }
                  }
                  @keyframes hero-dialogue-float {
                    0%, 100% { transform: translate3d(0, 0, 0) rotate(var(--r, 0deg)); }
                    50% { transform: translate3d(var(--float-x, 0px), var(--float-y, -10px), 0) rotate(calc(var(--r, 0deg) + 2deg)); }
                  }
                  @keyframes hero-aurora-drift {
                    from { transform: translate3d(0, 0, 0) scale(1); }
                    to { transform: translate3d(var(--dx), var(--dy), 0) scale(1.08); }
                  }
                `}</style>
                <span />
                <span />
              </div>
              <div aria-hidden="true" className="pointer-events-none mb-6 flex flex-col gap-3 px-2 lg:hidden">
                <div data-bubble className="w-fit max-w-full self-start">
                  <div className={cn("animate-[hero-dialogue-float_6s_ease-in-out_infinite] rounded-[9px_9px_4px_9px] px-2.5 py-1.5 font-mono text-[10px] leading-snug shadow-[2px_2px_0_#000] motion-reduce:animate-none", bubbleTone[bubbles[0].tone])}
                    style={{ ["--r" as string]: `${bubbles[0].r}deg`, ["--float-x" as string]: "2px", ["--float-y" as string]: "-4px", animationDelay: "-0s" }}>
                    {bubbles[0].text}
                  </div>
                </div>
                <div data-bubble className="w-fit max-w-full self-end">
                  <div className={cn("animate-[hero-dialogue-float_6s_ease-in-out_infinite] rounded-[9px_9px_4px_9px] px-2.5 py-1.5 font-mono text-[10px] leading-snug shadow-[2px_2px_0_#000] motion-reduce:animate-none", bubbleTone[bubbles[1].tone])}
                    style={{ ["--r" as string]: `${bubbles[1].r}deg`, ["--float-x" as string]: "2px", ["--float-y" as string]: "-4px", animationDelay: "-1s" }}>
                    {bubbles[1].text}
                  </div>
                </div>
              </div>
              <h1 id="hero-title" className="relative w-full lg:w-fit">
                <motion.span style={{ x: backX, y: backY }} className="block">
                  <span data-line="a" className="block overflow-hidden">
                    <motion.span
                      data-anim
                      initial={{ y: "105%" }}
                      animate={live ? { y: "0%" } : {}}
                      transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
                      className="block font-display text-[clamp(1.25rem,5.5vw,1.5rem)] lg:text-[clamp(1.12rem,3.22vw,3.22rem)] whitespace-nowrap font-bold leading-none tracking-[-0.03em] text-white/90"
                    >
                      Got a startup idea?
                    </motion.span>
                  </span>
                </motion.span>
                <motion.span style={{ x: frontX, y: frontY }} className="relative mt-2 block w-full">
                  <span data-line="b" className="block overflow-hidden lg:whitespace-nowrap">
                    <motion.span
                      data-anim
                      initial={{ y: "105%" }}
                      animate={live ? { y: "0%" } : {}}
                      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.18 }}
                      className="display-xl block uppercase lg:!text-[clamp(2.1rem,9.8vw,10.5rem)]"
                    >
                      <span className="block whitespace-nowrap text-[clamp(3rem,19vw,8rem)] lg:inline lg:text-inherit">Let&apos;s see</span>{" "}<span className="block w-fit text-[clamp(5rem,29vw,12rem)] lg:inline lg:text-inherit">you</span>
                    </motion.span>
                  </span>
                  <motion.span
                    data-anim
                    data-script
                    initial={{ opacity: 0, scale: 0.6, rotate: -20 }}
                    animate={live ? { opacity: 1, scale: 1, rotate: -4 } : {}}
                    transition={{ delay: 0.7, type: "spring", stiffness: 120, damping: 12 }}
                    className="relative left-[clamp(6rem,39vw,16rem)] lg:left-[max(0px,min(calc(100%_-_0.38em),calc(min(100vw,1680px)_-_clamp(2rem,8vw,7rem)_-_2.65em)))] -mt-[0.82em] lg:-mt-[0.60em] block w-fit font-script text-[clamp(4rem,23vw,9rem)] lg:text-[clamp(3.5rem,11.9vw,13.3rem)] leading-[0.95] text-green [text-shadow:6px_6px_0_#000]"
                  >
                    cook.
                  </motion.span>
                </motion.span>
              </h1>
              {/* chat fragments (decorative, draggable on desktop) */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 hidden lg:block">
                {bubbles.map((b, i) => (
                  <div key={i} data-bubble className="absolute w-max" style={{ left: b.x, top: b.y }}>
                    <motion.div
                      drag
                      dragSnapToOrigin
                      dragElastic={0.6}
                      whileDrag={{ scale: 1.08, rotate: 0 }}
                      initial={{ opacity: 0, y: 30, scale: 0.8 }}
                      animate={live ? { opacity: 1, y: 0, scale: 1 } : {}}
                      transition={{ delay: 0.9 + i * 0.12, type: "spring", stiffness: 160, damping: 16 }}
                      className="pointer-events-auto"
                    >
                      <div
                        className={cn(
                          "relative max-w-[min(22vw,15rem)] animate-[hero-dialogue-float_6s_ease-in-out_infinite] px-4 py-3 font-mono text-[0.78rem] leading-snug shadow-[4px_5px_0_#000] motion-reduce:animate-none",
                          bubbleTone[b.tone],
                          b.side === "l" ? "rounded-[18px_18px_18px_4px]" : "rounded-[18px_18px_4px_18px]",
                        )}
                        style={{ ["--r" as string]: `${b.r}deg`, ["--float-x" as string]: `${b.dx}px`, animationDelay: `${i * -1.3}s` }}
                      >
                        {b.text}
                      </div>
                    </motion.div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative mt-4 flex w-fit sm:mt-6">
              <Link
                href="/tickets"
                onClick={() => track("ticket_cta_click", { source: "hero" })}
                className="inline-flex min-h-12 items-center gap-3 rounded-full bg-green px-5 py-3 font-mono text-xs sm:min-h-14 sm:gap-4 sm:px-8 sm:py-4 sm:text-sm font-semibold uppercase tracking-[0.14em] text-void transition-colors hover:bg-green-soft"
              >
                Get Your Ticket
                <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
                  <path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.6" />
                </svg>
              </Link>
            </div>
              <div aria-hidden="true" className="pointer-events-none mt-5 flex flex-col gap-3 px-2 lg:hidden">
                <div data-bubble className="w-fit max-w-full self-end">
                  <div className={cn("animate-[hero-dialogue-float_6s_ease-in-out_infinite] rounded-[9px_9px_4px_9px] px-2.5 py-1.5 font-mono text-[10px] leading-snug shadow-[2px_2px_0_#000] motion-reduce:animate-none", bubbleTone[bubbles[3].tone])}
                    style={{ ["--r" as string]: `${bubbles[3].r}deg`, ["--float-x" as string]: "2px", ["--float-y" as string]: "-4px", animationDelay: "-3s" }}>
                    {bubbles[3].text}
                  </div>
                </div>
                <div data-bubble className="w-fit max-w-full self-start">
                  <div className={cn("animate-[hero-dialogue-float_6s_ease-in-out_infinite] rounded-[9px_9px_4px_9px] px-2.5 py-1.5 font-mono text-[10px] leading-snug shadow-[2px_2px_0_#000] motion-reduce:animate-none", bubbleTone[bubbles[2].tone])}
                    style={{ ["--r" as string]: `${bubbles[2].r}deg`, ["--float-x" as string]: "2px", ["--float-y" as string]: "-4px", animationDelay: "-2s" }}>
                    {bubbles[2].text}
                  </div>
                </div>
              </div>
          </div>

        </div>

        {/* bottom rail: the facts, always legible */}
        <motion.div
          data-anim
          data-meta
          initial={{ opacity: 0, y: 24 }}
          animate={live ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex flex-col gap-6 pt-5 md:flex-row md:items-center md:justify-between"
        >
          <div className="flex flex-col items-start gap-4">
            <p className="max-w-sm text-lg leading-snug text-white lg:text-xl">{home.hero.sub}</p>

          </div>

          <div className="md:shrink-0 md:text-right">
            <p className="font-display text-3xl font-extrabold tracking-tight text-green md:text-4xl">
              {event.datesUpper}
            </p>
            <a
              href="https://www.google.com/maps/dir/?api=1&destination=Inspiria+Knowledge+Campus%2C+Himachal+Vihar%2C+Matigara%2C+Siliguri%2C+West+Bengal+734010"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("directions_click")}
              className="mt-3 mb-1 inline-flex min-h-7 max-w-full items-center justify-center gap-1.5 rounded-full border border-white/60 bg-white/90 px-2.5 py-1 text-xs font-semibold leading-tight text-void shadow-[0_6px_24px_-10px_rgb(0_0_0/0.7)] backdrop-blur-xl transition-colors hover:bg-white"
            >
              <IconPin className="size-3.5 shrink-0 text-green-ink" aria-hidden="true" />
              <span className="text-balance">{venue.name}, {venue.locality}</span>
              <span className="sr-only"> (opens Google Maps directions in a new tab)</span>
            </a>
            <p className="eyebrow mt-3 text-white">{event.formatLine}</p>
          </div>
        </motion.div>
      </div>

    </section>
  );
}
