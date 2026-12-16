"use client";

import Link from "next/link";
import { Magnetic } from "@/components/animation/Magnetic";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";

type Props = {
  label?: string;
  href?: string;
  variant?: "green" | "ink" | "paper";
  size?: "md" | "lg" | "xl";
  shape?: "sticker" | "pill";
  className?: string;
  source: string;
};

const tones = {
  green: "bg-green text-void [--edge:#000]",
  ink: "bg-void text-white [--edge:#39c463]",
  paper: "bg-paper text-void [--edge:#000]",
};

const sizes = {
  md: "h-12 px-6 text-[0.8rem]",
  lg: "h-16 px-9 text-sm",
  xl: "h-20 md:h-24 px-10 md:px-14 text-base md:text-lg",
};

export function TicketButton({
  label = "TICKET DETAILS",
  href = "/tickets",
  variant = "green",
  size = "lg",
  shape = "sticker",
  className,
  source,
}: Props) {
  const isPill = shape === "pill";

  const silhouette = isPill
    ? "rounded-full"
    : "[clip-path:polygon(3%_8%,97%_0,100%_86%,4%_100%)]";

  return (
    <Magnetic className={className}>
      <Link
        href={href}
        onClick={() => track("ticket_cta_click", { source })}
        className={cn(
          "group relative isolate inline-flex items-center justify-center gap-3 font-mono font-semibold uppercase tracking-[0.14em]",
          "transition-transform duration-300 ease-[var(--ease-out-expo)] active:scale-95",
          isPill
            ? "rounded-full"
            : "hover:-rotate-2",
          sizes[size],
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 -z-10 bg-[var(--edge)] transition-transform duration-300",
            silhouette,
            !isPill &&
              "translate-x-[5px] translate-y-[6px] group-hover:translate-x-[8px] group-hover:translate-y-[9px]",
          )}
        />

        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 -z-10",
            silhouette,
            tones[variant],
          )}
        />

        <span
          className={cn(
            "relative",
            variant === "ink" ? "text-white" : "text-void",
          )}
        >
          {label}
        </span>

        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={cn(
            "relative size-5 transition-transform duration-300 group-hover:translate-x-1",
            !isPill && "group-hover:-rotate-12",
            variant === "ink" ? "text-green" : "text-void",
          )}
        >
          <path
            d="M4 12h14M13 6l6 6-6 6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap={isPill ? "round" : "square"}
            strokeLinejoin="round"
          />
        </svg>
      </Link>
    </Magnetic>
  );
}