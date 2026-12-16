import type { Metadata } from "next";
import {
  buildMetadata,
  pageMeta,
  breadcrumbLd,
  graph,
} from "@/lib/seo";
import {
  alsoIn,
  listedIn,
  groupById,
  people,
} from "@/lib/people";
import { SITE_URL } from "@/lib/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import {
  PersonCard,
  InhubMemberCard,
} from "@/components/people/PersonCard";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/cn";

export const metadata: Metadata = buildMetadata(pageMeta.people);

/* Structured SEO data */

const personLd = people.map((p) => ({
  "@type": "Person",
  "@id": `${SITE_URL}/people#${p.id}`,
  name: p.name,
  ...(p.designation ? { jobTitle: p.designation } : {}),
  ...(p.organisation
    ? {
        worksFor: {
          "@type": "Organization",
          name: p.organisation,
        },
      }
    : {}),
  ...(p.linkedin ? { sameAs: [p.linkedin] } : {}),
}));

/* Section ordering */

const sectionOrder = [
  "facilitators",
  "mentors",
  "judges",
  "organising",
  "inhub-team",
] as const;

const orderedGroups = sectionOrder.map((id) => groupById(id));

/* Section colours — shared with the homepage Journey */

const sectionColours: Record<string, string> = {
  facilitators: "bg-paper text-void",
  mentors: "on-green bg-green text-void",
  judges: "bg-[#DCE7F2] text-void",
  organising: "bg-slate text-void",
  "inhub-team": "bg-green-soft text-void",
};

export default function PeoplePage() {
  return (
    <>
      <JsonLd data={graph(breadcrumbLd("/people"), ...personLd)} />

      {/* Page hero */}

      <PageHero
        id="people-page-title"
        eyebrow="THE PEOPLE BEHIND STARTUP WEEKEND SILIGURI"
        title="The people behind"
        accent="the possibilities."
        lead="Meet the people who shape the experience, guide the participants and make 54 hours of building possible."
      >
        <nav
          aria-label="People sections"
          className="mt-8 flex flex-wrap gap-3 md:mt-10"
        >
          {orderedGroups.map((g) => (
            <a
              key={g.id}
              href={`#${g.id}`}
              className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-white/85 transition-colors duration-300 hover:border-green hover:bg-green hover:text-void"
            >
              {g.title}
            </a>
          ))}
        </nav>
      </PageHero>

      {/* People categories */}

      {orderedGroups.map((g) => {
        const listed = listedIn(g.id);
        const also = alsoIn(g.id);

        const isInhub = g.id === "inhub-team";

        const isGreen =
          g.id === "mentors" || g.id === "inhub-team";

        const inhubSlots = Array.from(
          { length: Math.max(10, listed.length) },
          (_, index) => listed[index]
        );

        return (
          <section
            key={g.id}
            id={g.id}
            aria-labelledby={`${g.id}-title`}
            className={cn(
              "scroll-mt-24 py-12 md:py-16",
              sectionColours[g.id]
            )}
          >
            <div className="container-x">

              {/* Section heading */}

              <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-7">
                  <h2
                    id={`${g.id}-title`}
                    className="font-display text-[clamp(1.85rem,4.35vw,4.85rem)] font-extrabold leading-[0.98] tracking-[-0.045em]"
                  >
                    {g.title}
                  </h2>
                </div>

                <p className="text-base leading-relaxed text-void/75 lg:col-span-5">
                  {g.intro}
                </p>
              </div>

              {/* Inhub E-Cell: compact five-column layout */}

              {isInhub ? (
                <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-6 lg:gap-y-10">
                  {inhubSlots.map((person, i) => (
                    <Reveal
                      as="li"
                      key={person?.id ?? `inhub-slot-${i}`}
                      delay={(i % 5) * 60}
                    >
                      <div
                        id={person?.id}
                        className="scroll-mt-24"
                      >
                        <InhubMemberCard
                          person={person}
                          tone="light"
                        />
                      </div>
                    </Reveal>
                  ))}
                </ul>
              ) : listed.length > 0 ? (

                /* Standard horizontal profile layout */

                <ul className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-8 md:mt-10 md:gap-y-10">
                  {listed.map((p, i) => (
                    <Reveal
                      as="li"
                      key={p.id}
                      delay={(i % 3) * 75}
                      className="w-full sm:w-[calc((100%_-_2rem)/2)] xl:w-[calc((100%_-_4rem)/3)]"
                    >
                      <div
                        id={p.id}
                        className="h-full scroll-mt-24"
                      >
                        <PersonCard
                          person={p}
                          tone="light"
                        />
                      </div>
                    </Reveal>
                  ))}
                </ul>
              ) : (

                /* Empty category announcement */

                <div className="mt-8 flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className="relative flex size-3 shrink-0"
                  >
                    <span
                      className={cn(
                        "absolute inset-0 animate-[pulse-ring_2s_ease-out_infinite] rounded-full",
                        isGreen
                          ? "bg-void"
                          : "bg-green-deep"
                      )}
                    />

                    <span
                      className={cn(
                        "relative size-3 rounded-full",
                        isGreen
                          ? "bg-void"
                          : "bg-green-deep"
                      )}
                    />
                  </span>

                  <p className="font-display text-lg font-semibold tracking-tight md:text-xl">
                    {g.empty}
                  </p>
                </div>
              )}

              {/* Members with multiple roles */}

              {also.length > 0 && (
                <p className="mt-8 text-sm leading-relaxed text-void/75">
                  Also part of the {g.title}:{" "}

                  {also.map((p, i) => (
                    <span key={p.id}>
                      {i > 0 ? ", " : ""}

                      <a
                        href={`#${p.id}`}
                        className="font-medium underline underline-offset-4 transition-opacity hover:opacity-60"
                      >
                        {p.name}
                      </a>{" "}

                      <span className="opacity-75">
                        ({groupById(p.roles[0].group).title})
                      </span>
                    </span>
                  ))}
                </p>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}