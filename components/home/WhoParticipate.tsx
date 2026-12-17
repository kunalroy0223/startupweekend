
import { home } from "@/lib/content";
import { SplitReveal } from "@/components/animation/SplitReveal";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { roleGlyphs } from "@/components/illustrations/Glyphs";

export function WhoParticipate() {
  const w = home.who;

  const placements = [
    "lg:col-start-1 lg:col-span-5 lg:row-start-1 lg:-rotate-2",
    "lg:col-start-8 lg:col-span-5 lg:row-start-1 lg:rotate-2 lg:mt-8",
    "lg:col-start-4 lg:col-span-6 lg:row-start-2",
    "lg:col-start-1 lg:col-span-5 lg:row-start-3 lg:rotate-1",
    "lg:col-start-8 lg:col-span-5 lg:row-start-3 lg:-rotate-2 lg:mt-6",
  ];

  return (
    <section
      aria-labelledby="who-title"
      className="relative overflow-hidden bg-paper py-14 text-void md:py-24"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 dot-field opacity-40"
      />

      <div className="container-x relative">
        {/* Section heading */}

        <div className="grid gap-6 md:grid-cols-12">
          <div className="md:col-span-8">
            <Eyebrow className="text-void/70">
              {w.eyebrow}
            </Eyebrow>

            <h2
              id="who-title"
              className="mt-5 font-display text-[clamp(1.85rem,4.35vw,4.85rem)] font-extrabold leading-[0.98] tracking-[-0.045em]"
            >
              <SplitReveal text="You don't need a" />{" "}

              <span className="relative inline-block origin-center -rotate-[3deg] md:-rotate-[5deg]">
                <span className="text-[#a9a8a2] line-through decoration-green decoration-[0.14em]">
                  founder title
                </span>
              </span>{" "}

              <SplitReveal
                text="to build something."
                delay={200}
              />
            </h2>
          </div>

          <p className="self-end text-lg leading-relaxed text-void/80 md:col-span-4">
            {w.body}
          </p>
        </div>

        {/* Compact open invitation canvas */}

        <div className="relative mt-10 md:mt-14">

          {/* Decorative accent */}

          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-[8%] top-[35%] hidden rotate-[-12deg] font-mono text-2xl font-bold tracking-tight text-green lg:block"
          >
            Yes, you!
          </span>

          <ul className="relative grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-7 lg:grid-cols-12 lg:gap-x-4 lg:gap-y-8">
            {w.roles.map((r, i) => {
              const Glyph = roleGlyphs[i];

              return (
                <li
                  key={r.title}
                  className={`group relative min-w-0 motion-safe:transition-transform motion-safe:duration-500 lg:hover:!rotate-0 ${placements[i] ?? ""}`}
                >
                  <div className="flex items-start gap-3 md:gap-5">

                    {/* Original illustration */}

                    <div className="relative shrink-0">
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 scale-75 rounded-full bg-green/0 blur-xl transition-all duration-500 group-hover:scale-110 group-hover:bg-green/30"
                      />

                      <Glyph className="relative size-12 motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:-translate-y-2 motion-safe:group-hover:rotate-6 md:size-[76px]" />
                    </div>

                    <div className="min-w-0 pt-1">

                      {/* Participant category */}

                      <h3 className="relative inline-block font-display text-[clamp(1.2rem,2.25vw,2.25rem)] font-extrabold leading-[1.05] tracking-[-0.045em] transition-colors duration-300 group-hover:text-green">
                        <SplitReveal
                          text={r.title}
                          stagger={35}
                        />

                        <span
                          aria-hidden="true"
                          className="absolute -bottom-1 left-0 h-[3px] w-0 -rotate-1 rounded-full bg-green transition-all duration-500 group-hover:w-full"
                        />
                      </h3>

                      {/* Description */}

                      <p className="mt-3 max-w-[32ch] text-sm font-medium leading-relaxed text-void/75 md:text-base">
                        {r.line}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Closing invitation */}

        <div className="mt-12 text-center md:mt-14">
          <p className="font-display text-[clamp(1.5rem,3.15vw,2.8rem)] font-bold leading-tight tracking-[-0.04em] text-green">
            Come as you are.
          </p>

          <div className="mt-7 flex justify-center">
            <p className="inline-block rounded-xl bg-void px-5 py-3 text-center font-mono text-sm uppercase tracking-[0.12em] text-green shadow-[2px_3px_0_#39c463]">
              {w.note}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
