"use client";

import Image from "next/image";
import { useState } from "react";
import { highlights, hasRealMedia } from "@/lib/media";
import { home } from "@/lib/content";
import { track } from "@/lib/analytics";
import { PlaceholderArt } from "./PlaceholderArt";
import { Lightbox } from "./Lightbox";

export function HighlightsWall() {
  const [open, setOpen] = useState<number | null>(null);

  const openAt = (i: number) => {
    setOpen(i);
    track("gallery_open", { slot: highlights[i].id, kind: highlights[i].kind });
  };

  return (
    <>
      <ul
        className="grid grid-flow-dense grid-cols-6 gap-3 [grid-auto-rows:clamp(56px,14vw,88px)] md:gap-4 lg:grid-cols-12 lg:[grid-auto-rows:clamp(48px,5.4vw,96px)]"
        aria-label="Previous edition highlights"
      >
        {highlights.map((h, i) => {
          const real = hasRealMedia(h);
          return (
            <li
              key={h.id}
              className="relative min-w-0 [grid-column:span_var(--cs)] [grid-row:span_var(--rs)] lg:[grid-column:span_var(--cl)] lg:[grid-row:span_var(--rl)]"
              style={{
                ["--cs" as string]: h.spanSm[0],
                ["--rs" as string]: h.spanSm[1],
                ["--cl" as string]: h.span[0],
                ["--rl" as string]: h.span[1],
              }}
            >
              <button
                type="button"
                onClick={() => openAt(i)}
                className="group relative block h-full w-full overflow-hidden rounded-xl bg-ink text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
                aria-label={`${h.kind === "video" ? "Play video" : "Open photo"}: ${h.caption}${real ? "" : " (coming soon)"}`}
              >
                <span className="absolute inset-0 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out motion-safe:group-hover:scale-[1.025]">
                  {real && h.src ? (
                    <Image src={h.src} alt={h.alt} fill sizes={`(min-width:1680px) ${Math.ceil(1568 * h.span[0] / 12)}px, (min-width:1024px) ${Math.ceil(94 * h.span[0] / 12)}vw, ${h.spanSm[0] === 6 ? 94 : 46}vw`} className="object-cover" />
                  ) : (
                    <PlaceholderArt seed={h.seed} label={h.alt} kind={h.kind} />
                  )}
                </span>

                {h.kind === "video" ? (
                  <span aria-hidden="true" className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-void/75 text-green motion-safe:transition-colors motion-safe:duration-200 group-hover:bg-void/95 md:size-14 lg:size-16">
                    <svg viewBox="0 0 24 24" className="ml-0.5 size-6 md:size-7">
                      <path d="M6 4l14 8-14 8z" fill="currentColor" />
                    </svg>
                  </span>
                ) : null}

                <span className="absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-1.5 bg-void/85 p-2.5 text-xs text-white opacity-0 motion-safe:transition-opacity motion-safe:duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 sm:p-3 sm:text-sm">
                  <span>{h.caption}</span>
                  <span className="font-mono text-[0.62rem] uppercase tracking-widest text-green">{h.kind}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-7 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => openAt(0)}
          className="group inline-flex items-center gap-3 border-b-2 border-green pb-1 font-mono text-sm font-semibold uppercase tracking-[0.16em] text-white hover:text-green"
        >
          {home.highlights.cta}
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
        </button>
        <p className="text-sm italic text-white/60">{home.highlights.note}</p>
      </div>

      <Lightbox index={open} onClose={() => setOpen(null)} onIndex={setOpen} />
    </>
  );
}

