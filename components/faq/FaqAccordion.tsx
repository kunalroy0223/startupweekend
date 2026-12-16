"use client";

import { useEffect, useState } from "react";
import type { Faq } from "@/lib/content";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";

export function FaqAccordion({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState<string | null>(
    items[0]?.id ?? null
  );

  // Preserve direct URL linking.
  useEffect(() => {
    const sync = () => {
      const id = window.location.hash.slice(1);

      if (items.some((f) => f.id === id)) {
        setOpen(id);
      }
    };

    sync();

    window.addEventListener("hashchange", sync);

    return () => {
      window.removeEventListener("hashchange", sync);
    };
  }, [items]);

  // Divide questions into two balanced columns.
  const midpoint = Math.ceil(items.length / 2);

  const columns = [
    items.slice(0, midpoint),
    items.slice(midpoint),
  ];

  return (
    <div
      data-faq-layout="two-column"
      className="grid w-full grid-cols-1 items-start gap-3 min-[1024px]:grid-cols-2 min-[1024px]:gap-4"
    >
      {columns.map((column, columnIndex) => (
        <ul
          key={columnIndex}
          className="flex w-full min-w-0 flex-col gap-3"
        >
          {column.map((f) => {
            const isOpen = open === f.id;

            return (
              <li
                key={f.id}
                id={f.id}
                className="min-w-0 scroll-mt-28"
              >
                <div className="overflow-hidden rounded-xl border border-void/10 bg-white">

                  {/* Question */}

                  <h2>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`${f.id}-panel`}
                      id={`${f.id}-btn`}
                      onClick={() => {
                        setOpen(isOpen ? null : f.id);

                        track("faq_toggle", {
                          id: f.id,
                          open: !isOpen,
                        });
                      }}
                      className={cn(
                        "flex w-full items-center gap-4 px-5 py-4 text-left transition-colors duration-300 md:px-6 md:py-5",
                        "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-void",
                        isOpen
                          ? "bg-green text-void"
                          : "bg-white text-void hover:bg-paper"
                      )}
                    >
                      <span className="min-w-0 flex-1 font-display text-base font-bold leading-tight tracking-tight md:text-xl">
                        {f.q}
                      </span>

                      {/* Circular expand icon */}

                      <span
                        aria-hidden="true"
                        className={cn(
                          "relative grid size-7 shrink-0 place-items-center rounded-full border border-void/70 transition-colors duration-300",
                          isOpen
                            ? "border-void bg-void text-green"
                            : "bg-transparent text-void"
                        )}
                      >
                        <svg
                          viewBox="0 0 12 12"
                          fill="none"
                          className="size-3"
                        >
                          <path
                            d="M1 6h10"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          />

                          <path
                            d="M6 1v10"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            className={cn(
                              "origin-center transition-transform duration-300",
                              isOpen && "rotate-90"
                            )}
                          />
                        </svg>
                      </span>
                    </button>
                  </h2>

                  {/* Expandable answer */}

                  <div
                    id={`${f.id}-panel`}
                    role="region"
                    aria-labelledby={`${f.id}-btn`}
                    inert={!isOpen}
                    className={cn(
                      "grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out-expo)] motion-reduce:transition-none",
                      isOpen
                        ? "grid-rows-[1fr]"
                        : "grid-rows-[0fr]"
                    )}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-void/10 px-5 py-5 text-base leading-relaxed text-void/85 md:px-6">

                        <p>{f.a}</p>

                        {f.list ? (
                          <ul className="mt-3 space-y-2">
                            {f.list.map((l) => (
                              <li
                                key={l}
                                className="flex items-start gap-3"
                              >
                                <span
                                  aria-hidden="true"
                                  className="mt-2.5 size-1.5 shrink-0 rounded-full bg-green"
                                />

                                <span>{l}</span>
                              </li>
                            ))}
                          </ul>
                        ) : null}

                      </div>
                    </div>
                  </div>

                </div>
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}