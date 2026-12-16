"use client";

import { useEffect, useRef, useState } from "react";

type PromptItem = { sector: string; idea: string };

type Progress = { index: number; count: number };

const CHARACTER_MS = 24;
const BETWEEN_PROMPTS_MS = 250;

/**
 * One shared typing queue: finish a prompt, pause, then start the next.
 * The next prompt also waits until its row reaches the viewport.
 */
export function PromptLog({ items }: { items: readonly PromptItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState<Progress | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !items.length) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || !("IntersectionObserver" in window)) {
      setProgress(null);
      return;
    }

    setProgress({ index: 0, count: 0 });

    let index = 0;
    let seenThrough = -1;
    let running = false;
    let timer: number | undefined;
    let pause: number | undefined;

    const typeNext = () => {
      if (running || index >= items.length || index > seenThrough) return;

      running = true;
      const currentIndex = index;
      const length = 2 + items[currentIndex].sector.length + items[currentIndex].idea.length;
      const startedAt = performance.now();

      const tick = () => {
        const count = Math.min(
          length,
          1 + Math.floor((performance.now() - startedAt) / CHARACTER_MS),
        );

        setProgress({ index: currentIndex, count });

        if (count >= length) {
          window.clearInterval(timer);

          pause = window.setTimeout(() => {
            index = currentIndex + 1;
            running = false;
            setProgress({ index, count: 0 });
            typeNext();
          }, BETWEEN_PROMPTS_MS);
        }
      };

      timer = window.setInterval(tick, CHARACTER_MS);
      tick();
    };

    const rows = Array.from(el.querySelectorAll<HTMLElement>("[data-prompt-row]"));
    const rowIndices = new Map<Element, number>(rows.map((row, i) => [row, i]));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const rowIndex = rowIndices.get(entry.target);
          if (rowIndex === undefined) continue;

          seenThrough = Math.max(seenThrough, rowIndex);
          observer.unobserve(entry.target);
        }
        typeNext();
      },
      { threshold: 0.25 },
    );

    rows.forEach((row) => observer.observe(row));

    return () => {
      observer.disconnect();
      window.clearInterval(timer);
      window.clearTimeout(pause);
    };
  }, [items]);

  return (
    <div
      ref={ref}
      className="min-w-0 overflow-hidden rounded-2xl bg-void p-5 font-mono text-sm text-white shadow-lg shadow-black/15 md:p-7 md:text-base"
    >
      <div
        aria-hidden="true"
        className="mb-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b border-white/10 pb-3 text-[0.65rem] uppercase tracking-[0.12em] text-white/65 sm:gap-3"
      >
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57] sm:size-3" />
          <span className="size-2.5 rounded-full bg-[#febc2e] sm:size-3" />
          <span className="size-2.5 rounded-full bg-[#28c840] sm:size-3" />
        </div>
        <span className="truncate text-center">starting-points.log</span>
        <span className="flex shrink-0 items-center gap-1.5 text-green">
          <span className="size-2 rounded-full bg-green shadow-[0_0_8px_#39c463,0_0_14px_#39c463] motion-safe:animate-[pulse_1.5s_ease-in-out_infinite]" />
          live
        </span>
      </div>

      <ul className="space-y-4">
        {items.map((it, index) => (
          <li
            key={it.sector}
            data-prompt-row
            className="grid min-w-0 gap-1 lg:grid-cols-[8rem_minmax(0,1fr)] lg:gap-4"
          >
            <span className="text-green">
              <span aria-hidden="true" className={progress === null || index < progress.index || (index === progress.index && progress.count > 0) ? "" : "invisible"}>&gt; </span>
              <span className="relative inline-block">
                <span className="opacity-0">{it.sector}</span>
                <span aria-hidden="true" className="absolute inset-0">
                  {progress === null || index < progress.index
                    ? it.sector
                    : index === progress.index
                      ? it.sector.slice(0, Math.max(0, progress.count - 2))
                      : ""}
                </span>
              </span>
            </span>
            <span className="relative block min-w-0 break-words leading-relaxed">
              <span className="opacity-0">{it.idea}</span>
              <span aria-hidden="true" className="absolute inset-0">
                {progress === null || index < progress.index
                  ? it.idea
                  : index === progress.index
                    ? it.idea.slice(0, Math.max(0, progress.count - 2 - it.sector.length))
                    : ""}
              </span>
            </span>
          </li>
        ))}
      </ul>

      <style>{`@keyframes prompt-caret-blink { 50% { opacity: 0; } }`}</style>
      <p aria-hidden="true" className={`mt-4 text-green ${progress !== null && progress.index < items.length ? "invisible" : ""}`}>
        &gt; <span className="inline-block h-[1em] w-[2px] translate-y-0.5 rounded-full bg-green shadow-[0_0_6px_#39c463] motion-safe:animate-[prompt-caret-blink_1s_step-end_infinite]" />
      </p>
    </div>
  );
}
