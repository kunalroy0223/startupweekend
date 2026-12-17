import { home } from "@/lib/content";
import { SplitReveal } from "@/components/animation/SplitReveal";
import { Marquee } from "@/components/animation/Marquee";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Spark } from "@/components/illustrations/Glyphs";
import { HighlightsWall } from "@/components/gallery/HighlightsWall";

export function Highlights() {
  const h = home.highlights;

  return (
    <section
      aria-labelledby="highlights-title"
      className="relative overflow-hidden bg-void home-section text-white"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 dot-field-dark opacity-50"
      />

      {/* Section heading */}

      <div className="container-x relative">
        <div className="grid gap-5 md:grid-cols-12 md:items-end md:gap-8">
          <div className="md:col-span-8">
            <Eyebrow className="text-white/70">
              {h.eyebrow}
            </Eyebrow>

            <h2
              id="highlights-title"
              className="mt-5 font-display text-[clamp(1.85rem,4.35vw,4.85rem)] font-extrabold leading-[0.98] tracking-[-0.05em]"
            >
              <SplitReveal text="The moments" />

              <br />

              <span className="text-green">
                <SplitReveal
                  text="that made it."
                  delay={200}
                />
              </span>
            </h2>
          </div>

          <div className="md:col-span-4 md:pb-1">
            <p className="font-display text-[clamp(1.1rem,1.8vw,1.45rem)] font-bold leading-tight">
              {h.lead}
            </p>

            <p className="mt-2 leading-relaxed text-white/70">
              {h.body}
            </p>
          </div>
        </div>
      </div>

      {/* Tilted green marquee */}

      <div
        aria-hidden="true"
        className="relative my-10 md:my-14 lg:my-16"
      >
        <div
          className="relative -left-[5%] w-[110%] -rotate-[1.5deg] bg-green py-2 text-void md:-rotate-2 lg:-rotate-[2.5deg]"
        >
          <Marquee
            speed={36}
            className="[&>div>div]:min-w-[100vw] [&>div>div]:justify-around"
          >
            {[
              "Ideas pitched",
              "Teams formed",
              "Things built",
              "Memories made",
            ].map((w) => (
              <span
                key={w}
                className="mx-5 flex items-center gap-5 whitespace-nowrap font-display text-xl font-extrabold uppercase tracking-tight md:text-3xl"
              >
                {w}

                <Spark className="size-4 shrink-0 text-void md:size-5" />
              </span>
            ))}
          </Marquee>
        </div>
      </div>

      {/* Automatic photo and video galleries */}

      <div className="container-x relative">
        <HighlightsWall />
      </div>
    </section>
  );
}