"use client";

import { useEffect, useState } from "react";
import { event } from "@/lib/site";
import { getCountdown, pad2, type Countdown as CountdownT } from "@/lib/countdown";
import { cn } from "@/lib/cn";

const panel = cn(
  "relative w-full max-w-[36rem] rounded-[24px] border border-white/15",
  "bg-white/[0.045] bg-[linear-gradient(165deg,rgba(255,255,255,0.055),transparent_50%)]",
  "backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_12px_36px_rgba(0,0,0,0.22)]",
  "px-2 py-4 sm:px-6 sm:py-5",
  "before:pointer-events-none before:absolute before:inset-x-[12%] before:top-0 before:h-px",
  "before:bg-gradient-to-r before:from-transparent before:via-white/30 before:to-transparent",
);

const UNITS = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hours" },
  { key: "minutes", label: "Minutes" },
  { key: "seconds", label: "Seconds" },
] as const;

/**
 * Live countdown to the first event date (IST).
 * The server renders "--" placeholders (no stale or invented numbers in HTML);
 * the browser fills in real values and ticks on each second boundary.
 * The visible digits are aria-hidden; screen readers get one stable sentence
 * instead of a per-second announcement.
 */
export function Countdown({ className }: { className?: string }) {
  const [c, setC] = useState<CountdownT | null>(null);

  useEffect(() => {
    let id = 0;
    const tick = () => {
      const now = Date.now();
      setC(getCountdown(now, event.startsAtIso, event.endsAtExclusive));
      id = window.setTimeout(tick, 1000 - (now % 1000) + 5);
    };
    tick();
    return () => window.clearTimeout(id);
  }, []);

  if (c?.status === "live") {
    return (
      <div className={cn(panel, className)} role="status">
        <p className="eyebrow flex justify-center items-center gap-2 text-green">
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-[pulse-ring_1.6s_ease-out_infinite] rounded-full bg-green" />
            <span className="relative size-2 rounded-full bg-green" />
          </span>
          Event weekend
        </p>
        <p className="mt-3 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
          Day {pad2(c.dayOfEvent)} of 03
        </p>
        <p className="mt-1 text-sm text-white/70">{event.dates} · {event.shortName}</p>
      </div>
    );
  }

  if (c?.status === "ended") {
    return (
      <div className={cn(panel, className)} role="status">
        <p className="eyebrow text-white/70">That&apos;s a wrap</p>
        <p className="mt-3 font-display text-2xl font-extrabold tracking-tight md:text-3xl">{event.name} has ended.</p>
        <p className="mt-1 text-sm text-white/70">Thank you to every builder, mentor and organiser.</p>
      </div>
    );
  }

  return (
    <div className={cn(panel, className)}>
      <p className="sr-only">
        Countdown to {event.name}, taking place {event.dates}.
        {c ? ` ${c.days} days, ${c.hours} hours and ${c.minutes} minutes to go.` : ""}
      </p>
      <style>{`
        @keyframes countdown-rise {
          from { transform: translateY(48%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes countdown-beat {
          0%, 100% { opacity: 1; }
          50% { opacity: .35; }
        }
        @media (prefers-reduced-motion: no-preference) {
          .countdown-value { animation: countdown-rise 320ms cubic-bezier(.2,.75,.25,1); }
          .countdown-colon { animation: countdown-beat 1s ease-in-out infinite; }
        }
      `}</style>
      <div aria-hidden="true" className="grid grid-cols-4 font-display text-[clamp(1.5rem,7.2vw,3.5rem)] font-extrabold leading-none tabular-nums">
        {UNITS.map(({ key, label }, index) => {
          const value = c ? pad2(c[key]) : "--";
          return (
            <div key={key} className="relative">
              {index > 0 && (
                <span className="countdown-colon absolute left-0 top-0 flex h-[1em] -translate-x-1/2 items-center text-green">
                  <span className="text-[0.68em] leading-none">:</span>
                </span>
              )}
              <div className="overflow-hidden">
                <span key={value} className="countdown-value block tracking-[-0.045em]">{value}</span>
              </div>
              <span className="mt-2 block font-mono text-[clamp(0.55rem,2.4vw,0.75rem)] font-medium uppercase tracking-[0.14em] text-white/70 sm:tracking-[0.2em]">
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
