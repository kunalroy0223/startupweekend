
import { home } from "@/lib/content";
import { Eyebrow } from "@/components/ui/Eyebrow";

export function WhyParticipate() {
  const w = home.why;

  const positions = [
    "lg:col-start-1 lg:row-start-1",
    "lg:col-start-3 lg:row-start-1",
    "lg:col-start-1 lg:row-start-2",
    "lg:col-start-3 lg:row-start-2",
    "lg:col-start-2 lg:row-start-3 lg:text-center",
  ];

  const paths = [
    "M500 200 Q430 150 360 100",
    "M500 200 Q570 150 640 100",
    "M500 200 Q430 250 360 300",
    "M500 200 Q570 250 640 300",
    "M500 200 L500 400",
  ];

  return (
    <section
      aria-labelledby="why-title"
      className="mt-5 overflow-visible font-sans text-base font-normal leading-normal tracking-normal"
    >
      <div className="container-x relative">
        <Eyebrow className="text-white/70">
          {w.eyebrow}
        </Eyebrow>

        {/* Section heading */}

        <h2
          id="why-title"
          className="mt-5 overflow-visible font-display text-[clamp(1.85rem,4.35vw,4.85rem)] font-extrabold leading-[0.98] tracking-[-0.05em]"
        >
          <span>More than a weekend.</span>

          <br />

          <span className="inline-block text-green">
            A starting point.
          </span>
        </h2>

        {/* Constellation layout */}

        <div className="relative mt-8 md:mt-12">

          {/* Existing connecting wires */}

          <svg
            data-constellation
            aria-hidden="true"
            viewBox="0 0 1000 600"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
          >
            {paths.map((d, i) => (
              <g key={d}>
                <path
                  d={d}
                  fill="none"
                  stroke="#39c463"
                  strokeWidth="1"
                  strokeOpacity=".35"
                  vectorEffect="non-scaling-stroke"
                />

                <path
                  d={d}
                  pathLength="100"
                  fill="none"
                  stroke="#39c463"
                  strokeWidth="2"
                  strokeDasharray="12 88"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  className="why-current"
                  style={{
                    animationDelay: `${-i * 0.65}s`,
                  }}
                />
              </g>
            ))}
          </svg>

          {/* Central animated constellation */}

          <div className="relative grid place-items-center py-8 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-0 lg:h-2/3 lg:py-0">
            <div className="relative grid size-32 place-items-center lg:size-44">

              {/* Ambient breathing glow */}

              <div
                aria-hidden="true"
                className="why-aura pointer-events-none absolute -inset-5 rounded-full bg-green/15 blur-2xl"
              />

              <svg
                aria-hidden="true"
                viewBox="0 0 160 160"
                className="relative size-full overflow-visible"
              >

                {/* Outer ring — clockwise */}

                <g className="why-orbit-outer">
                  <circle
                    cx="80"
                    cy="80"
                    r="68"
                    fill="none"
                    stroke="#39c463"
                    strokeWidth="1"
                    strokeOpacity=".45"
                    strokeDasharray="2 7"
                  />

                  {/* Subtle orbital accents */}

                  <g className="why-orbit-accent">
                    <circle
                      cx="80"
                      cy="12"
                      r="1.8"
                      fill="#39c463"
                    />

                    <circle
                      cx="148"
                      cy="80"
                      r="1.8"
                      fill="#39c463"
                    />

                    <circle
                      cx="80"
                      cy="148"
                      r="1.8"
                      fill="#39c463"
                    />

                    <circle
                      cx="12"
                      cy="80"
                      r="1.8"
                      fill="#39c463"
                    />
                  </g>
                </g>

                {/* Inner ring background */}

                <circle
                  cx="80"
                  cy="80"
                  r="48"
                  fill="#080808"
                  stroke="#39c463"
                  strokeWidth="1"
                  strokeOpacity=".4"
                />

                {/* Inner ring — anticlockwise */}

                <g className="why-orbit-inner">

                  {/* Illuminated arc segments */}

                  <circle
                    cx="80"
                    cy="80"
                    r="48"
                    pathLength="100"
                    fill="none"
                    stroke="#39c463"
                    strokeWidth="1.4"
                    strokeDasharray="10 40"
                    strokeLinecap="round"
                    strokeOpacity=".8"
                    className="why-orbit-accent"
                  />

                  {/* Small orbital highlights */}

                  <circle
                    cx="80"
                    cy="32"
                    r="1.8"
                    fill="#9affbd"
                    className="why-orbit-accent"
                  />

                  <circle
                    cx="80"
                    cy="128"
                    r="1.8"
                    fill="#9affbd"
                    className="why-orbit-accent"
                  />
                </g>

                {/* Stationary central spark */}

                <path
                  className="why-star"
                  d="M80 24 Q86 70 136 80 Q86 88 80 136 Q73 88 24 80 Q73 72 80 24Z"
                  fill="#39c463"
                />

                {/* Secondary spark */}

                <path
                  d="M122 23 L125 34 L136 37 L125 40 L122 51 L119 40 L108 37 L119 34Z"
                  fill="#39c463"
                  opacity=".65"
                />
              </svg>
            </div>
          </div>

          {/* Participation benefits */}

          <ul className="relative grid gap-8 border-l border-green/30 why-mobile-wire pl-6 lg:grid-cols-[36%_28%_36%] lg:grid-rows-3 lg:gap-0 lg:min-h-[450px] lg:border-0 lg:pl-0">
            {w.benefits.map((b, i) => (
              <li
                key={b.title}
                className={`relative self-center py-5 lg:py-3 ${
                  i === 4
                    ? "lg:self-start lg:pt-7 lg:[&>p]:mx-auto"
                    : i % 2 === 0
                      ? "lg:pr-7 lg:text-right lg:[&>p]:ml-auto"
                      : "lg:pl-7 lg:text-left"
                } ${positions[i]}`}
              >

                {/* Connection point */}

                <span
                  aria-hidden="true"
                  className={`absolute -left-[29px] top-7 size-2 rounded-full bg-green shadow-[0_0_12px_#39c463] lg:top-1/2 lg:-translate-y-1/2 ${
                    i === 4
                      ? "lg:!top-0 lg:!left-1/2 lg:-translate-x-1/2"
                      : i % 2 === 0
                        ? "lg:left-auto lg:-right-1"
                        : "lg:-left-1"
                  }`}
                />

                {/* Benefit title */}

                <h3 className="font-display text-[clamp(1.4rem,2.5vw,2.3rem)] font-extrabold leading-tight tracking-tight">
                  {b.title}
                </h3>

                {/* Corrected description typography */}

                <p className="mt-3 max-w-sm font-sans text-base font-normal leading-relaxed tracking-normal text-white/75">
                  {b.line}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <style>{`

        /* Existing wire animation */

        .why-current {
          animation: why-flow 3.6s linear infinite;
        }

        @keyframes why-flow {
          from {
            stroke-dashoffset: 0;
          }

          to {
            stroke-dashoffset: -100;
          }
        }

        /* Clockwise outer orbit */

        .why-orbit-outer {
          transform-box: view-box;
          transform-origin: center;
          animation: why-clockwise 18s linear infinite;
        }

        @keyframes why-clockwise {
          from {
            transform: rotate(0deg);
          }

          to {
            transform: rotate(360deg);
          }
        }

        /* Anticlockwise inner orbit */

        .why-orbit-inner {
          transform-box: view-box;
          transform-origin: center;
          animation: why-anticlockwise 12s linear infinite;
        }

        @keyframes why-anticlockwise {
          from {
            transform: rotate(0deg);
          }

          to {
            transform: rotate(-360deg);
          }
        }

        /* Soft orbital glow */

        .why-orbit-accent {
          filter: drop-shadow(0 0 3px #39c463);
        }

        /* Central spark breathing glow */

        .why-star {
          animation: why-glow 4s ease-in-out infinite;
        }

        @keyframes why-glow {
          0%, 100% {
            filter: drop-shadow(0 0 5px #39c463);
          }

          50% {
            filter: drop-shadow(0 0 15px #39c463);
          }
        }

        /* Ambient green aura */

        .why-aura {
          animation: why-aura-pulse 4s ease-in-out infinite;
        }

        @keyframes why-aura-pulse {
          0%, 100% {
            opacity: 0.5;
            transform: scale(0.9);
          }

          50% {
            opacity: 1;
            transform: scale(1.12);
          }
        }

        /* Existing mobile wire animation */

        @media (max-width: 1023px) {
          .why-mobile-wire::before {
            content: "";
            position: absolute;
            left: -1px;
            top: 0;
            bottom: 0;
            width: 2px;
            pointer-events: none;

            background: repeating-linear-gradient(
              to bottom,
              transparent 0px,
              transparent 100px,
              #39c463 130px,
              transparent 160px
            );

            background-size: 100% 160px;
            animation: why-mobile-flow 2.8s linear infinite;
          }

          @keyframes why-mobile-flow {
            to {
              background-position: 0 160px;
            }
          }
        }

        /* Reduced motion accessibility */

        @media (prefers-reduced-motion: reduce) {
          .why-current,
          .why-star,
          .why-orbit-outer,
          .why-orbit-inner,
          .why-aura,
          .why-mobile-wire::before {
            animation: none;
          }

          .why-current {
            opacity: 0;
          }

          .why-aura {
            opacity: 0.7;
          }
        }

      `}</style>
    </section>
  );
}
