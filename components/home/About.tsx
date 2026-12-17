import { home } from "@/lib/content";
import { SplitReveal } from "@/components/animation/SplitReveal";
import { ScrubWords } from "@/components/animation/ScrubWords";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Squiggle } from "@/components/illustrations/Glyphs";
import { Stamp } from "@/components/illustrations/Stamp";
import { Journey } from "./Journey";

export function About() {
  const a = home.about;

  return (
    <section
      aria-labelledby="about-title"
      className="relative z-10 bg-void text-white"
    >
      <div className="container-x relative pb-10 pt-8 md:pb-14 md:pt-12">
        <Eyebrow className="text-white/70">
          {a.eyebrow}
        </Eyebrow>

        <div className="mt-5 grid items-center gap-8 md:gap-10 lg:grid-cols-12 lg:gap-12">

          {/* Main heading and introduction */}

          <div className="lg:col-span-7">
            <h2
              id="about-title"
              className="relative max-w-[16ch] font-display text-[clamp(1.85rem,4.35vw,4.85rem)] font-extrabold leading-[0.98] tracking-[-0.045em]"
            >
              <SplitReveal
                text="At some point, every idea needs a"
                stagger={42}
              />{" "}

              <span className="relative inline-block whitespace-nowrap">
                <SplitReveal
                  text="first believer."
                  delay={240}
                  stagger={42}
                  wordClassName="text-green [text-shadow:3px_3px_0_#000]"
                />

                <Squiggle className="absolute -bottom-[0.12em] left-0 h-[0.18em] w-full text-white" />
              </span>
            </h2>

            <div className="mt-7 max-w-[38rem] md:mt-9">
              {a.intro.map((t, i) => (
                <ScrubWords
                  key={i}
                  text={t}
                  className={
                    i === 0
                      ? "font-sans text-[clamp(1.05rem,1.5vw,1.35rem)] font-normal leading-[1.65] text-white/80"
                      : "mt-4 font-display text-[clamp(1.15rem,1.8vw,1.65rem)] font-medium leading-[1.4] tracking-tight text-white/90 md:mt-5"
                  }
                />
              ))}
            </div>
          </div>

          {/* Experience description */}

          <div className="flow-root max-w-xl lg:col-span-5">
            <div className="float-right mb-2 ml-4 size-24 md:size-28">
              <Stamp className="block size-full" />
            </div>

            {a.body.map((t, i) => (
              <p
                key={i}
                className="text-[clamp(1.05rem,1.3vw,1.175rem)] leading-[1.65] text-white/80 [&+p]:mt-4"
              >
                {t}
              </p>
            ))}
          </div>
        </div>

        {/* Closing statement */}

        <p className="mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-2 md:mt-10">
          <span className="font-display text-[clamp(1.05rem,1.6vw,1.5rem)] font-medium leading-relaxed tracking-tight text-white/85">
            You don&apos;t need a perfect plan.
          </span>

          <span className="font-display text-[clamp(1.4rem,2.5vw,2.5rem)] font-semibold leading-tight tracking-[-0.035em] text-green">
            You just need to start.
          </span>
        </p>
      </div>

      <Journey />
    </section>
  );
}