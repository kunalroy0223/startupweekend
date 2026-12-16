import { home } from "@/lib/content";
import { Eyebrow } from "@/components/ui/Eyebrow";

export function WhyParticipate() {
  const w = home.why;
  const positions = ["lg:col-start-1 lg:row-start-1", "lg:col-start-3 lg:row-start-1", "lg:col-start-1 lg:row-start-2", "lg:col-start-3 lg:row-start-2", "lg:col-start-2 lg:row-start-3 lg:text-center"];
  const paths = ["M500 200 Q430 150 360 100", "M500 200 Q570 150 640 100", "M500 200 Q430 250 360 300", "M500 200 Q570 250 640 300", "M500 200 L500 400"];

  return (
    <section aria-labelledby="why-title" className="mt-5 overflow-visible font-display text-[clamp(1.85rem,4.35vw,4.85rem)] font-extrabold leading-[0.98] tracking-[-0.05em]">
      <div className="container-x relative">
        <Eyebrow className="text-white/70">{w.eyebrow}</Eyebrow>
        <h2 id="why-title" className="mt-5 overflow-visible font-display text-[clamp(1.96rem,5.6vw,6.3rem)] font-extrabold leading-[1.05] tracking-[-0.05em]">
          <span>More than a weekend.</span>
          <br />
          <span className="inline-block overflow-visible px-[0.12em] pb-[0.3em] pt-[0.08em] font-script text-[1.15em] font-normal leading-[1.35] tracking-normal text-green">
            A starting point.
          </span>
        </h2>
        <div className="relative mt-8 md:mt-12">
          <svg data-constellation aria-hidden="true" viewBox="0 0 1000 600" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block">
            {paths.map((d, i) => (
              <g key={d}>
                <path d={d} fill="none" stroke="#39c463" strokeWidth="1" strokeOpacity=".35" vectorEffect="non-scaling-stroke" />
                <path d={d} pathLength="100" fill="none" stroke="#39c463" strokeWidth="2" strokeDasharray="12 88" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="why-current" style={{ animationDelay: `${-i * 0.65}s` }} />
              </g>
            ))}
          </svg>
          <div className="relative grid place-items-center py-8 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-0 lg:h-2/3 lg:py-0">
            <div className="relative grid size-32 place-items-center lg:size-44">
              <div aria-hidden="true" className="absolute inset-0 rounded-full bg-green/10 blur-2xl" />
              <svg aria-hidden="true" viewBox="0 0 160 160" className="relative size-full overflow-visible">
                <circle cx="80" cy="80" r="68" fill="none" stroke="#39c463" strokeOpacity=".35" strokeDasharray="2 7" />
                <circle cx="80" cy="80" r="48" fill="#080808" stroke="#39c463" strokeOpacity=".4" />
                <path className="why-star" d="M80 24 Q86 70 136 80 Q86 88 80 136 Q73 88 24 80 Q73 72 80 24Z" fill="#39c463" />
                <path d="M122 23 L125 34 L136 37 L125 40 L122 51 L119 40 L108 37 L119 34Z" fill="#39c463" opacity=".65" />
              </svg>
            </div>
          </div>
          <ul className="relative grid gap-8 border-l border-green/30 why-mobile-wire pl-6 lg:grid-cols-[36%_28%_36%] lg:grid-rows-3 lg:gap-0 lg:min-h-[450px] lg:border-0 lg:pl-0">
            {w.benefits.map((b, i) => (
              <li key={b.title} className={`relative self-center py-5 lg:py-3 ${i === 4 ? "lg:self-start lg:pt-7 lg:[&>p]:mx-auto" : i % 2 === 0 ? "lg:pr-7 lg:text-right lg:[&>p]:ml-auto" : "lg:pl-7 lg:text-left"} ${positions[i]}`}>
                <span aria-hidden="true" className={`absolute -left-[29px] top-7 size-2 rounded-full bg-green shadow-[0_0_12px_#39c463] lg:top-1/2 lg:-translate-y-1/2 ${i === 4 ? "lg:!top-0 lg:!left-1/2 lg:-translate-x-1/2" : i % 2 === 0 ? "lg:left-auto lg:-right-1" : "lg:-left-1"}`} />
                <h3 className="font-display text-[clamp(1.4rem,2.5vw,2.3rem)] font-extrabold leading-tight tracking-tight">{b.title}</h3>
                <p className="mt-3 max-w-sm text-base leading-relaxed text-white/75">{b.line}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <style>{`
        .why-current { animation: why-flow 3.6s linear infinite; }
        .why-star { animation: why-glow 4s ease-in-out infinite; }
        @keyframes why-flow { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -100; } }
        @keyframes why-glow { 0%, 100% { filter: drop-shadow(0 0 5px #39c463); } 50% { filter: drop-shadow(0 0 15px #39c463); } }
        @media (max-width: 1023px) {
          .why-mobile-wire::before { content: ""; position: absolute; left: -1px; top: 0; bottom: 0; width: 2px; pointer-events: none; background: repeating-linear-gradient(to bottom, transparent 0px, transparent 100px, #39c463 130px, transparent 160px); background-size: 100% 160px; animation: why-mobile-flow 2.8s linear infinite; }
          @keyframes why-mobile-flow { to { background-position: 0 160px; } }
        }
        @media (prefers-reduced-motion: reduce) { .why-current, .why-star, .why-mobile-wire::before { animation: none; } .why-current { opacity: 0; } }
      `}</style>
    </section>
  );
}
