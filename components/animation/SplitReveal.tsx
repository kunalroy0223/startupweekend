
"use client";

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type ElementType,
} from "react";
import { cn } from "@/lib/cn";

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  wordClassName?: string;

  /** Extra space inside each word mask. */
  maskClassName?: string;

  /** Release clipping after the reveal animation. */
  releaseMask?: boolean;

  /** Stagger between words in ms. */
  stagger?: number;

  delay?: number;

  /** Start immediately instead of on view. */
  immediate?: boolean;

  id?: string;
};

/**
 * Word-by-word mask reveal.
 * Text remains selectable and crawlable.
 */
export function SplitReveal({
  text,
  as: Tag = "span",
  className,
  wordClassName,
  maskClassName,
  releaseMask = false,
  stagger = 55,
  delay = 0,
  immediate,
  id,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  const [shown, setShown] = useState(false);
  const [maskReleased, setMaskReleased] = useState(false);

  const words = text.split(" ");

  const animationDuration = 1100;

  useEffect(() => {
    if (immediate) {
      const t = window.setTimeout(() => setShown(true), 30);

      return () => window.clearTimeout(t);
    }

    const el = ref.current;

    if (!el) return;

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      {
        rootMargin: "0px 0px -12% 0px",
      },
    );

    io.observe(el);

    return () => io.disconnect();
  }, [immediate]);

  /* Release the masks after the final word finishes. */

  useEffect(() => {
    if (!releaseMask || !shown) {
      setMaskReleased(false);
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const totalDuration = reducedMotion
      ? 0
      : delay +
        Math.max(0, words.length - 1) * stagger +
        animationDuration +
        50;

    const timer = window.setTimeout(() => {
      setMaskReleased(true);
    }, totalDuration);

    return () => window.clearTimeout(timer);
  }, [shown, releaseMask, delay, stagger, words.length]);

  return (
    <Tag
      ref={ref}
      id={id}
      className={cn(className)}
      data-shown={shown || undefined}
    >
      {words.map((w, i) => (
        <Fragment key={i}>
          <span
            className={cn(
              "inline-block pb-[0.08em] -mb-[0.08em] align-bottom",
              maskReleased
                ? "overflow-visible"
                : "overflow-hidden",
              maskClassName,
            )}
          >
            <span
              data-anim
              className={cn(
                "inline-block transition-transform duration-[1100ms] ease-[var(--ease-out-expo)] motion-reduce:transition-none",
                shown
                  ? "translate-y-0"
                  : "translate-y-[108%]",
                wordClassName,
              )}
              style={{
                transitionDelay: `${delay + i * stagger}ms`,
              }}
            >
              {w}
            </span>
          </span>

          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
