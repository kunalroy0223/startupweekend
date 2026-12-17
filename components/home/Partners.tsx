
import Image from "next/image";
import { home, partnerTiers, type Partner } from "@/lib/content";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Marquee } from "@/components/animation/Marquee";
import { Spark } from "@/components/illustrations/Glyphs";

function PartnerLogo({ partner }: { partner: Partner }) {
  if (!partner.src) return null;

  return (
    <Image
      src={partner.src}
      alt={partner.name}
      width={partner.w}
      height={partner.h}
      sizes="220px"
      className={
        partner.src === "/partners/inhub-ecell.png"
          ? "h-auto max-h-14 w-auto max-w-[220px] shrink-0 object-contain md:max-h-[78px]"
          : "h-auto max-h-10 w-auto max-w-[180px] shrink-0 object-contain md:max-h-14 md:max-w-[220px]"
      }
    />
  );
}

export function Partners() {
  const p = home.partners;

  const partners = partnerTiers
    .flatMap((tier) => tier.partners)
    .filter((partner) => Boolean(partner.src));

  return (
    <section
      aria-labelledby="partners-title"
      className="relative overflow-hidden bg-white py-14 text-void md:py-20"
    >
      {/* Section heading */}

      <div className="container-x text-center">
        <div className="flex justify-center">
          <Eyebrow className="text-void/70">
            {p.eyebrow}
          </Eyebrow>
        </div>

        <h2
          id="partners-title"
          className="mt-5 font-display text-[clamp(1.68rem,3.92vw,4.2rem)] font-extrabold leading-[1.05] tracking-[-0.045em]"
        >
          {p.title}
        </h2>
      </div>

      {/* Compact partner ribbon */}

      <div className="relative mt-9 border-y border-green bg-white md:mt-12">
        <Marquee
          speed={45}
          className="py-3 md:py-4 hover:[&>div]:[animation-play-state:paused] motion-reduce:overflow-x-auto [&>div>div]:min-w-[100vw] [&>div>div]:justify-around"
        >
          {partners.map((partner) => (
            <div
              key={partner.name}
              className="flex shrink-0 items-center gap-8 px-5 md:gap-14 md:px-8"
            >
              <PartnerLogo partner={partner} />

              {/* Subtle green spark separator */}

              <span aria-hidden="true">
                <Spark className="size-3 shrink-0 text-green md:size-3.5" />
              </span>
            </div>
          ))}
        </Marquee>

        {/* Soft edge fading */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-white to-transparent md:w-24"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white to-transparent md:w-24"
        />
      </div>
    </section>
  );
}
