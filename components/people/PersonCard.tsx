"use client";

import Image from "next/image";
import { useState } from "react";
import { type Person } from "@/lib/people";
import { IconLinkedIn } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";

const PLACEHOLDER = "/images/people/placeholder.webp";

/* Custom filenames for exceptions */

const photoOverrides: Record<string, string> = {
  "sonam-wangdi-bhutia": "sonam-wangdi.webp",
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("");

/* ========================================
   REUSABLE PROFILE PORTRAIT
======================================== */

function PersonPortrait({
  person,
  light = false,
  circular = false,
}: {
  person?: Person;
  light?: boolean;
  circular?: boolean;
}) {
  const filename = person
    ? photoOverrides[person.id] ?? `${person.id}.webp`
    : null;

  const originalSrc =
    person?.photo?.src ??
    (filename
      ? `/images/people/${filename}`
      : PLACEHOLDER);

  return (
    <PortraitImage
      key={originalSrc}
      src={originalSrc}
      person={person}
      light={light}
      circular={circular}
    />
  );
}

function PortraitImage({
  src,
  person,
  light,
  circular,
}: {
  src: string;
  person?: Person;
  light: boolean;
  circular: boolean;
}) {
  const [imageSrc, setImageSrc] = useState(src);
  const [failed, setFailed] = useState(false);

  const isPlaceholder = imageSrc === PLACEHOLDER;

  if (failed) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "grid h-full w-full place-items-center",
          light ? "bg-black/5" : "bg-green/10"
        )}
      >
        <span
          className={cn(
            "font-display font-extrabold tracking-tight",
            circular ? "text-2xl" : "text-3xl",
            light ? "text-void" : "text-green"
          )}
        >
          {person ? initials(person.name) : "?"}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={imageSrc}
      alt={
        isPlaceholder || !person
          ? ""
          : `Portrait of ${person.name}`
      }
      fill
      sizes="128px"
      className={cn(
        "object-cover transition-transform duration-500",
        circular
          ? "group-hover:scale-110"
          : "group-hover:scale-105"
      )}
      onError={() => {
        if (imageSrc !== PLACEHOLDER) {
          setImageSrc(PLACEHOLDER);
        } else {
          setFailed(true);
        }
      }}
    />
  );
}

/* ========================================
   STANDARD HORIZONTAL PROFILE
======================================== */

type PersonCardProps = {
  person: Person;
  compact?: boolean;
  headingLevel?: 3 | 4;
  tone?: "dark" | "light";
  variant?: number;
};

export function PersonCard({
  person,
  compact = false,
  headingLevel = 3,
  tone = "dark",
}: PersonCardProps) {
  const light = tone === "light";
  const Heading = headingLevel === 3 ? "h3" : "h4";

  /* Organising Team uses circular portraits */

  const circular = true;

  return (
    <article
      className={cn(
        "group flex w-full items-start gap-4 sm:gap-5",
        light ? "text-void" : "text-white"
      )}
    >
      {/* Portrait */}

      <div
        className={cn(
          "relative shrink-0 overflow-hidden",

          circular ? "rounded-full" : "rounded-2xl",

          compact
            ? "size-20"
            : "size-24 sm:size-28 lg:size-32",

          light ? "bg-black/10" : "bg-white/5"
        )}
      >
        <PersonPortrait
          person={person}
          light={light}
          circular={circular}
        />
      </div>

      {/* Profile information */}

      <div className="min-w-0 flex-1 py-1">
        <Heading className="font-display text-xl font-extrabold leading-tight tracking-[-0.035em] md:text-2xl">
          {person.name}
        </Heading>

        {person.designation && (
          <p
            className={cn(
              "mt-1.5 text-sm font-medium leading-snug",
              light ? "text-void/80" : "text-white/80"
            )}
          >
            {person.designation}
          </p>
        )}

        {person.organisation && (
          <p
            className={cn(
              "mt-1 text-sm leading-snug",
              light ? "text-void/70" : "text-white/60"
            )}
          >
            {person.organisation}
          </p>
        )}

        {/* LinkedIn */}

        {person.linkedin && (
          <div className="mt-3 flex items-center gap-3">
            <a
              href={person.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${person.name} on LinkedIn`}
              title="LinkedIn"
              className={cn(
                "inline-flex size-8 items-center justify-center rounded-full border transition-colors duration-300",
                light
                  ? "border-black/20 text-void hover:bg-void hover:text-white"
                  : "border-white/15 text-green hover:bg-green hover:text-void"
              )}
            >
              <IconLinkedIn className="size-4" />
            </a>
          </div>
        )}

        {/* Expandable biography */}

        {!compact && person.bio && (
          <details className="mt-2">
            <summary
              className={cn(
                "w-fit cursor-pointer text-xs font-medium underline-offset-4 hover:underline",
                light ? "text-void" : "text-green"
              )}
            >
              About
            </summary>

            <p
              className={cn(
                "mt-3 text-sm leading-relaxed",
                light ? "text-void/80" : "text-white/70"
              )}
            >
              {person.bio}
            </p>
          </details>
        )}
      </div>
    </article>
  );
}

/* ========================================
   COMPACT INHUB E-CELL PROFILE
======================================== */

export function InhubMemberCard({
  person,
  tone = "dark",
}: {
  person?: Person;
  tone?: "dark" | "light";
}) {
  const light = tone === "light";

  return (
    <article
      className={cn(
        "group flex flex-col items-center text-center",
        light ? "text-void" : "text-white"
      )}
    >
      {/* Circular portrait */}

      <div
        className={cn(
          "relative size-20 overflow-hidden rounded-full sm:size-24",
          light ? "bg-black/10" : "bg-white/5"
        )}
      >
        <PersonPortrait
          person={person}
          light={light}
          circular
        />
      </div>

      {/* Member name */}

      <h3 className="mt-3 font-display text-base font-bold leading-tight tracking-tight md:text-lg">
        {person?.name ?? "To be announced"}
      </h3>

      {/* Designation */}

      {person?.designation && (
        <p
          className={cn(
            "mt-1 text-xs leading-snug md:text-sm",
            light ? "text-void/75" : "text-white/70"
          )}
        >
          {person.designation}
        </p>
      )}

      {/* LinkedIn */}

      {person?.linkedin && (
        <a
          href={person.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View ${person.name} on LinkedIn`}
          title="LinkedIn"
          className={cn(
            "mt-2 inline-flex size-7 items-center justify-center transition-transform duration-300 hover:scale-110",
            light ? "text-void" : "text-green"
          )}
        >
          <IconLinkedIn className="size-4" />
        </a>
      )}
    </article>
  );
}