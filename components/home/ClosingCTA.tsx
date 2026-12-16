"use client";

import { home } from "@/lib/content";
import { TicketButton } from "@/components/ui/TicketButton";

export function ClosingCTA() {
  const c = home.closing;

  return (
    <section
      aria-labelledby="closing-title"
      className="on-green relative isolate overflow-hidden bg-green text-void"
    >
      <div className="container-x relative grid min-h-[clamp(25rem,65svh,44rem)] place-items-center py-16 text-center md:py-24">

        <div className="relative z-10 w-full">

          <p className="mb-5 font-mono text-xs font-semibold uppercase tracking-[0.25em] text-void md:text-sm">
            54 Hours. One Weekend.
          </p>

          <h2
            id="closing-title"
            className="mx-auto max-w-[18ch] font-display text-[clamp(1.85rem,4.35vw,4.85rem)] font-extrabold leading-[0.98] tracking-[-0.05em] text-white [text-shadow:3px_3px_0_#000]"
          >
            {c.title}
          </h2>

          <p className="mx-auto mt-6 max-w-lg text-base font-medium leading-relaxed text-white [text-shadow:0_1px_4px_rgba(0,0,0,0.65)] md:text-lg">
            {c.body}
          </p>

          <div className="mt-8 flex justify-center md:mt-10">
            <TicketButton
              label="GET YOUR TICKET"
              size="lg"
              variant="ink"
              shape="pill"
              source="closing"
            />
          </div>

        </div>
      </div>
    </section>
  );
}