"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { nav, event } from "@/lib/site";
import { Logo } from "@/components/ui/Logo";
import { useLenis } from "@/components/animation/SmoothScroll";
import { cn } from "@/lib/cn";

export function SiteNav() {
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  const { scrollY } = useScroll();
  const lenis = useLenis();

  const menuBtn = useRef<HTMLButtonElement>(null);

  /* ========================================
     SCROLL BEHAVIOUR
  ======================================== */

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;

    setHidden(y > 240 && y > prev + 4);

    if (y < prev - 4) {
      setHidden(false);
    }
  });

  // Close menu on route change.
  useEffect(() => setOpen(false), [pathname]);

  /* ========================================
     MOBILE MENU BEHAVIOUR
  ======================================== */

  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();

    document.documentElement.style.overflow =
      open ? "hidden" : "";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtn.current?.focus();
      }
    };

    if (open) {
      window.addEventListener("keydown", onKey);
    }

    return () => {
      window.removeEventListener("keydown", onKey);

      document.documentElement.style.overflow = "";

      if (open) lenis?.start();
    };
  }, [open, lenis]);

  return (
    <>
      {/* ========================================
          ACCESSIBILITY
      ======================================== */}

      <a
        href="#main"
        className="sr-only-focusable fixed left-4 top-4 z-[120] bg-green px-4 py-2 font-mono text-sm text-void"
      >
        Skip to content
      </a>

      {/* ========================================
          FLOATING GLASS NAVBAR
      ======================================== */}

      <motion.header
        initial={false}
        animate={{
          y: hidden && !open ? "-130%" : "0%",
        }}
        transition={{
          duration: 0.5,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="pointer-events-none fixed inset-x-0 top-0 z-[100] px-3 pt-3 md:px-6 md:pt-4 lg:px-8"
      >

        {/* Compact centered glass container */}

        <div
          className={cn(
            "pointer-events-auto relative mx-auto",
            "flex w-full items-center justify-between",
            "min-h-[64px] rounded-2xl px-4 py-2",

            // Glass background
            "bg-void/65",
            "bg-gradient-to-br from-white/[0.10] to-white/[0.03]",
            "backdrop-blur-2xl",

            // Glass border and depth
            "border border-white/[0.12]",
            "shadow-[0_8px_32px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.08)]",

            // Existing mobile and tablet dimensions
            "md:min-h-[72px] md:rounded-[20px] md:px-6",

            // Compact desktop dimensions
            "lg:max-w-[1100px]",
            "lg:min-h-[64px]",
            "lg:gap-6 lg:px-6 lg:py-2"
          )}
        >

          {/* ========================================
              STARTUP WEEKEND LOGO
          ======================================== */}

          <Link
            href="/"
            aria-label={`${event.name} — home`}
            className="relative block shrink-0"
          >
            <Logo
              tone="dark"
              priority
              className="h-9 w-auto md:h-11"
            />
          </Link>

          {/* ========================================
              DESKTOP NAVIGATION
          ======================================== */}

          <nav
            aria-label="Primary"
            className="hidden min-w-0 flex-1 lg:block"
          >

            <ul className="flex w-full items-center justify-evenly gap-2">

              {nav.map((item) => {
                const active = item.href === pathname;

                return (
                  <li
                    key={item.href}
                    className="flex flex-1 items-center justify-center"
                  >

                    <Link
                      href={item.href}
                      aria-current={
                        active ? "page" : undefined
                      }
                      className={cn(
                        "group relative isolate flex items-center justify-center",
                        "whitespace-nowrap rounded-lg px-3 py-2 xl:px-4",

                        // Bold navigation typography
                        "font-mono text-[0.78rem] font-bold uppercase tracking-[0.14em]",

                        "transition-colors duration-300",

                        active
                          ? "text-void"
                          : "text-white/75 hover:text-white"
                      )}
                    >

                      {/* Animated active page indicator */}

                      {active ? (
                        <motion.span
                          layoutId="nav-active"
                          className="absolute inset-0 -z-10 rounded-lg bg-green"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                        />
                      ) : null}

                      <span className="relative">
                        {item.label}
                      </span>

                    </Link>

                  </li>
                );
              })}

            </ul>

          </nav>

          {/* ========================================
              MOBILE MENU BUTTON
          ======================================== */}

          <button
            ref={menuBtn}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="site-menu"
            className="relative grid size-12 shrink-0 place-items-center rounded-xl bg-green text-void lg:hidden"
          >

            <span className="sr-only">
              {open ? "Close menu" : "Open menu"}
            </span>

            <span
              aria-hidden="true"
              className="relative block h-3 w-6"
            >

              <span
                className={cn(
                  "absolute left-0 top-0 h-[3px] w-6 bg-void transition-transform duration-300",

                  open &&
                    "translate-y-[5px] rotate-45"
                )}
              />

              <span
                className={cn(
                  "absolute bottom-0 left-0 h-[3px] w-4 bg-void transition-all duration-300",

                  open &&
                    "w-6 -translate-y-[4px] -rotate-45"
                )}
              />

            </span>

          </button>

        </div>

      </motion.header>

      {/* ========================================
          MOBILE NAVIGATION MENU
      ======================================== */}

      <AnimatePresence>

        {open ? (

          <motion.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"

            initial={{
              clipPath:
                "polygon(0 0, 100% 0, 100% 0, 0 0)",
            }}

            animate={{
              clipPath:
                "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
            }}

            exit={{
              clipPath:
                "polygon(0 100%, 100% 100%, 100% 100%, 0 100%)",
            }}

            transition={{
              duration: 0.7,
              ease: [0.76, 0, 0.24, 1],
            }}

            className="dot-field-dark fixed inset-0 z-[95] flex flex-col bg-void pt-28"
          >

            <nav
              aria-label="Mobile"
              className="container-x flex-1"
            >

              <ul className="flex flex-col gap-1">

                {nav.map((item, i) => {
                  const active = item.href === pathname;

                  return (

                    <motion.li
                      key={item.href}

                      initial={{
                        y: 60,
                        opacity: 0,
                        rotate: 4,
                      }}

                      animate={{
                        y: 0,
                        opacity: 1,
                        rotate: 0,
                      }}

                      transition={{
                        delay: 0.25 + i * 0.06,
                        duration: 0.7,
                        ease: [0.16, 1, 0.3, 1],
                      }}

                      style={{
                        paddingLeft:
                          `${[0, 14, 4, 22, 8, 0][i] ?? 0}%`,
                      }}
                    >

                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}

                        aria-current={
                          active ? "page" : undefined
                        }

                        className={cn(
                          "group flex items-start gap-3 font-display",
                          "text-[clamp(3rem,15vw,6rem)]",
                          "font-extrabold leading-[0.95] tracking-[-0.04em]",

                          active
                            ? "text-green"
                            : "text-white"
                        )}
                      >
                        {item.label}
                      </Link>

                    </motion.li>

                  );
                })}

              </ul>

            </nav>

          </motion.div>

        ) : null}

      </AnimatePresence>
    </>
  );
}