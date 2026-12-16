import Image from "next/image";
import { home, partnerTiers, type Partner } from "@/lib/content";
import { Eyebrow } from "@/components/ui/Eyebrow";

function PartnerLogo({ partner }: { partner: Partner }) {
  return (
    <li className="flex min-w-0 items-center justify-center px-2">
      {partner.src ? (
        <Image src={partner.src} alt={partner.name} width={partner.w} height={partner.h}
          sizes="(max-width: 640px) 42vw, 220px"
          className={partner.src === "/partners/inhub-ecell.png"
            ? "h-auto max-h-[89.6px] w-auto max-w-full object-contain md:max-h-[112px]"
            : "h-auto max-h-16 w-auto max-w-full object-contain md:max-h-20"}
          style={{ maxWidth: "min(100%, 220px)" }} />
      ) : <span className="font-display text-2xl font-bold">{partner.name}</span>}
    </li>
  );
}

export function Partners() {
  const p = home.partners;
  const [global, ...local] = partnerTiers;
  return (
    <section aria-labelledby="partners-title" className="relative bg-white py-16 text-void md:py-24">
      <div className="container-x text-center">
        <div className="flex justify-center"><Eyebrow className="text-void/70">{p.eyebrow}</Eyebrow></div>
        <h2 id="partners-title" className="mt-5 font-display text-[clamp(1.68rem,3.92vw,4.2rem)] font-extrabold leading-[1.05] tracking-[-0.045em]">{p.title}</h2>
        <div className="mx-auto mt-12 max-w-5xl md:mt-16">
          <h3 className="eyebrow text-void/60">{global.title}</h3>
          <ul className="mt-7 grid grid-cols-2 items-center gap-x-5 gap-y-8 sm:grid-cols-4 md:gap-x-10">
            {global.partners.map(partner => <PartnerLogo key={partner.name} partner={partner} />)}
          </ul>
        </div>
        <div className="mx-auto mt-14 grid max-w-4xl gap-10 md:mt-20 md:grid-cols-3 md:gap-8">
          {local.map(tier => (
            <div key={tier.title}>
              <h3 className="eyebrow text-void/60">{tier.title}</h3>
              <ul className="mt-5 flex min-h-24 items-center justify-center">
                {tier.partners.map(partner => <PartnerLogo key={partner.name} partner={partner} />)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
