
import type { ReactNode } from "react";
import { SplitReveal } from "@/components/animation/SplitReveal";
import { Eyebrow } from "./Eyebrow";
import { cn } from "@/lib/cn";

type PageHeroProps = {
  id: string;
  eyebrow: string;
  title: string;
  accent?: string;
  lead?: ReactNode;
  children?: ReactNode;

  /** Optional heading layout override. */
  titleClassName?: string;

  /** Display the accent on a separate line. */
  accentNewLine?: boolean;
};

export function PageHero({
  id,
  eyebrow,
  title,
  accent,
  lead,
  children,
  titleClassName,
  accentNewLine = false,
}: PageHeroProps) {
  return (
    <section
      aria-labelledby={id}
      className="relative overflow-hidden bg-void pb-12 pt-28 text-white md:pb-16 md:pt-36"
    >
      {/* Background grid */}

      <div
        aria-hidden="true"
        className="grid-field absolute inset-0 opacity-25"
      />

      {/* Green aura */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-15%] top-[-10%] h-[70vh] w-[70vw] [background:radial-gradient(closest-side,rgb(57_196_99/0.14),transparent)]"
      />

      {/* Hero content */}

      <div className="container-x relative">
        <Eyebrow>{eyebrow}</Eyebrow>

        <h1
          id={id}
          className={cn(
            "mt-6 font-display text-[clamp(1.85rem,4.35vw,4.85rem)] font-extrabold leading-[1.10] tracking-[-0.035em]",
            titleClassName ?? "max-w-[16ch]",
          )}
        >
          <SplitReveal
            text={title}
            immediate
            releaseMask
            maskClassName="pt-[0.10em] -mt-[0.10em] pb-[0.15em] -mb-[0.15em]"
          />

          {accent ? (
            <>
              {accentNewLine ? <br /> : " "}

              <SplitReveal
                text={accent}
                immediate
                delay={220}
                releaseMask
                wordClassName="text-green"
                maskClassName="pt-[0.10em] -mt-[0.10em] pb-[0.15em] -mb-[0.15em]"
              />
            </>
          ) : null}
        </h1>

        {lead ? (
          <div className="mt-6 max-w-xl text-base leading-relaxed text-white/75 md:text-lg">
            {lead}
          </div>
        ) : null}

        {children}
      </div>
    </section>
  );
}
