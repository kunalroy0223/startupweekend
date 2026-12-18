"use client";

import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  highlights,
  hasRealMedia,
  type HighlightSlot,
} from "@/lib/media";
import { home } from "@/lib/content";
import { track } from "@/lib/analytics";
import { PlaceholderArt } from "./PlaceholderArt";
import { Lightbox } from "./Lightbox";

const photos = highlights
  .map((slot, index) => ({ slot, index }))
  .filter(({ slot }) => slot.kind === "photo");

const videos = highlights
  .map((slot, index) => ({ slot, index }))
  .filter(({ slot }) => slot.kind === "video");

type ArchiveItem = (typeof photos)[number];

const photoShapes = [
  "aspect-[4/3] w-[64vw] max-w-[300px] sm:w-[320px] lg:w-[380px] lg:max-w-none",
  "aspect-[3/4] w-[42vw] max-w-[195px] sm:w-[210px] lg:w-[245px] lg:max-w-none",
  "aspect-[5/4] w-[58vw] max-w-[270px] sm:w-[290px] lg:w-[340px] lg:max-w-none",
  "aspect-square w-[50vw] max-w-[230px] sm:w-[240px] lg:w-[280px] lg:max-w-none",
];

const rotations = [
  "-rotate-1 sm:-rotate-2",
  "rotate-1",
  "-rotate-1",
  "rotate-1 sm:rotate-2",
];

const controlClass =
  "grid size-9 shrink-0 place-items-center rounded-full border border-white/20 text-white transition-colors hover:border-green hover:bg-green hover:text-void focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green md:size-10";

/* Navigation icons */

function Arrow({
  direction,
}: {
  direction: "left" | "right";
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`size-4 ${
        direction === "left" ? "rotate-180" : ""
      }`}
      aria-hidden="true"
    >
      <path
        d="M4 12h15m-6-6 6 6-6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlaybackIcon({ paused }: { paused: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4"
      aria-hidden="true"
    >
      {paused ? (
        <path d="M7 4l13 8-13 8z" fill="currentColor" />
      ) : (
        <>
          <rect
            x="6"
            y="4"
            width="4"
            height="16"
            rx="1"
            fill="currentColor"
          />
          <rect
            x="14"
            y="4"
            width="4"
            height="16"
            rx="1"
            fill="currentColor"
          />
        </>
      )}
    </svg>
  );
}

function MuteIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="m16 9 6 6m0-6-6 6" />
    </svg>
  );
}

/* Muted video preview */

function VideoPreview({
  slot,
  enabled,
}: {
  slot: HighlightSlot;
  enabled: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = ref.current;

    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      {
        threshold: 0.2,
      }
    );

    observer.observe(video);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = ref.current;

    if (!video) return;

    video.muted = true;

    if (visible && enabled) {
      video.play().catch(() => {
        // Retain the poster if autoplay is restricted.
      });
    } else {
      video.pause();
    }

    return () => video.pause();
  }, [visible, enabled]);

  return (
    <>
      {slot.src ? (
        <Image
          src={slot.src}
          alt={slot.alt}
          fill
          sizes="(max-width: 767px) 78vw, 440px"
          className="object-cover"
        />
      ) : (
        <PlaceholderArt
          seed={slot.seed}
          label={slot.alt}
          kind="video"
        />
      )}

      {slot.video && (
        <video
          ref={ref}
          src={slot.video}
          poster={slot.src}
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          aria-hidden="true"
          onPlaying={() => setReady(true)}
          onError={() => setReady(false)}
          className={`pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-500 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </>
  );
}

/* Reusable automatic filmstrip */

function Filmstrip({
  items,
  kind,
  lightboxOpen,
  onOpen,
}: {
  items: ArchiveItem[];
  kind: "photo" | "video";
  lightboxOpen: boolean;
  onOpen: (index: number) => void;
}) {
  const reduceMotion = useReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);

  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [touching, setTouching] = useState(false);
  const [focused, setFocused] = useState(false);
  const resumeTimer = useRef<number | null>(null);

  const clearResumeTimer = () => {
    if (resumeTimer.current !== null) {
      window.clearTimeout(resumeTimer.current);
      resumeTimer.current = null;
    }
  };

  const resumeAfterInteraction = () => {
    clearResumeTimer();

    resumeTimer.current = window.setTimeout(() => {
      setTouching(false);
      resumeTimer.current = null;
    }, 1500);
  };

  useEffect(() => {
    return () => {
      if (resumeTimer.current !== null) {
        window.clearTimeout(resumeTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!lightboxOpen) {
      setFocused(false);
      setHovered(false);
    }
  }, [lightboxOpen]);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  const isVideo = kind === "video";

  const stopped =
    paused ||
    hovered ||
    touching ||
    focused ||
    !visible ||
    !pageVisible ||
    Boolean(reduceMotion) ||
    lightboxOpen;

  const previewsEnabled =
    visible &&
    pageVisible &&
    !lightboxOpen &&
    !paused &&
    !reduceMotion;

  /* Pause when the section leaves the viewport. */

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  /* Pause when the browser tab becomes inactive. */

  useEffect(() => {
    const sync = () => setPageVisible(!document.hidden);

    sync();

    document.addEventListener("visibilitychange", sync);

    return () => {
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  /* Continuous automatic movement. */

  useEffect(() => {
    const viewport = viewportRef.current;
    const group = groupRef.current;

    if (!viewport || !group || stopped) return;

    let frame = 0;
    let last = 0;
    let position = viewport.scrollLeft;

    const animate = (now: number) => {
      if (!last) last = now;

      const delta = Math.min(now - last, 50);
      last = now;

      const mobile = window.innerWidth < 768;

      const speed = isVideo
        ? mobile
          ? 18
          : 26
        : mobile
          ? 22
          : 34;

      const loopWidth = group.getBoundingClientRect().width;

      position += (speed * delta) / 1000;

      if (loopWidth > 0 && position >= loopWidth) {
        position %= loopWidth;
      }

      viewport.scrollLeft = position;

      frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [stopped, isVideo]);

  /* Manual navigation */

  const move = (direction: -1 | 1) => {
    const viewport = viewportRef.current;
    const group = groupRef.current;

    if (!viewport || !group) return;

    setTouching(true);
    resumeAfterInteraction();

    const loopWidth = group.getBoundingClientRect().width;
    const distance = viewport.clientWidth * 0.7;

    let position = viewport.scrollLeft;

    if (direction === -1 && position < distance) {
      position += loopWidth;
      viewport.scrollLeft = position;
    }

    if (direction === 1 && position >= loopWidth) {
      position %= loopWidth;
      viewport.scrollLeft = position;
    }

    viewport.scrollBy({
      left: direction * distance,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby={`${kind}-archive-title`}
      className="relative min-w-0"
    >
      {/* Archive heading */}

      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 md:mb-6">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-green md:text-xs">
            {isVideo ? "Video highlights" : "Photo archive"}
          </p>

          <h3
            id={`${kind}-archive-title`}
            className="mt-2 font-display text-[clamp(1.5rem,3vw,2.75rem)] font-bold leading-tight tracking-[-0.04em]"
          >
            {isVideo
              ? "Relive the energy."
              : "The weekend in frames."}
          </h3>
        </div>

        {/* Compact navigation controls */}

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`Previous ${kind}s`}
            onClick={() => move(-1)}
            className={controlClass}
          >
            <Arrow direction="left" />
          </button>

          <button
            type="button"
            aria-label={
              paused
                ? `Resume ${kind} carousel`
                : `Pause ${kind} carousel`
            }
            onClick={() => setPaused((previous) => !previous)}
            disabled={Boolean(reduceMotion)}
            className={`${controlClass} disabled:opacity-40`}
          >
            <PlaybackIcon
              paused={paused || Boolean(reduceMotion)}
            />
          </button>

          <button
            type="button"
            aria-label={`Next ${kind}s`}
            onClick={() => move(1)}
            className={controlClass}
          >
            <Arrow direction="right" />
          </button>
        </div>
      </div>

      {/* Continuous filmstrip */}

      <div className="relative">
        <div
          ref={viewportRef}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") {
              setHovered(true);
            }
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") {
              setHovered(false);
            }
          }}
          onTouchStart={() => {
            clearResumeTimer();
            setHovered(false);
            setFocused(false);
            setTouching(true);
          }}
          onTouchEnd={resumeAfterInteraction}
          onTouchCancel={resumeAfterInteraction}
          onFocusCapture={(event) => {
            if (event.target.matches(":focus-visible")) {
              setFocused(true);
            }
          }}
          onBlurCapture={(event) => {
            if (
              !event.currentTarget.contains(
                event.relatedTarget
              )
            ) {
              setFocused(false);
            }
          }}
          className={`overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [--edge-fade:12px] md:[--edge-fade:32px] [mask-image:linear-gradient(to_right,transparent,black_var(--edge-fade),black_calc(100%_-_var(--edge-fade)),transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_var(--edge-fade),black_calc(100%_-_var(--edge-fade)),transparent)] ${
            isVideo ? "py-2 md:py-3" : "py-5"
          }`}
        >
          <div className="flex w-max items-center">
            {[0, 1, 2].map((copy) => (
              <div
                key={copy}
                ref={copy === 0 ? groupRef : undefined}
                aria-hidden={copy !== 0 ? true : undefined}
                className={`flex shrink-0 items-center ${
                  isVideo
                    ? "gap-3 pr-3 md:gap-5 md:pr-5"
                    : "gap-3 pr-3 sm:gap-4 sm:pr-4 lg:gap-7 lg:pr-7"
                }`}
              >
                {items.map(({ slot, index }, i) => (
                  <figure
                    key={`${copy}-${slot.id}`}
                    className={`group relative shrink-0 ${
                      isVideo
                        ? ""
                        : rotations[i % rotations.length]
                    } motion-safe:transition-transform motion-safe:duration-500 hover:rotate-0`}
                  >
                    <button
                      type="button"
                      tabIndex={copy === 0 ? 0 : -1}
                      onClick={() => onOpen(index)}
                      aria-label={
                        isVideo
                          ? `Watch with sound: ${slot.caption}`
                          : `Open photo: ${slot.caption}`
                      }
                      className={`relative block overflow-hidden rounded-lg bg-ink text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green ${
                        isVideo
                          ? "aspect-video w-[78vw] max-w-[340px] md:w-[400px] md:max-w-none xl:w-[440px]"
                          : photoShapes[i % photoShapes.length]
                      }`}
                    >
                      {/* Media */}

                      {isVideo ? (
                        <VideoPreview
                          slot={slot}
                          enabled={previewsEnabled}
                        />
                      ) : hasRealMedia(slot) && slot.src ? (
                        <Image
                          src={slot.src}
                          alt={slot.alt}
                          fill
                          sizes="(max-width: 767px) 72vw, 380px"
                          className="object-cover motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <PlaceholderArt
                          seed={slot.seed}
                          label={slot.alt}
                          kind={slot.kind}
                        />
                      )}

                      {/* Subtle caption gradient */}

                      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />

                      {/* Muted video indicator */}

                      {isVideo && (
                        <span className="absolute right-3 top-3 grid size-7 place-items-center rounded-full bg-black/65 text-white backdrop-blur-sm">
                          <MuteIcon />
                        </span>
                      )}

                      {/* Hover play button */}

                      {isVideo && (
                        <span className="absolute left-1/2 top-1/2 hidden size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-green text-void opacity-0 transition-opacity lg:grid lg:group-hover:opacity-100 lg:group-focus-within:opacity-100">
                          <svg
                            viewBox="0 0 24 24"
                            className="ml-0.5 size-5 md:size-6"
                            aria-hidden="true"
                          >
                            <path
                              d="M6 4l14 8-14 8z"
                              fill="currentColor"
                            />
                          </svg>
                        </span>
                      )}

                      {/* Caption */}

                      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3 md:p-4">
                        <span className="font-display text-sm font-medium leading-tight text-white md:text-base">
                          {slot.caption}
                        </span>

                        <svg
                          viewBox="0 0 24 24"
                          className="size-4 shrink-0 text-green"
                          aria-hidden="true"
                        >
                          <path
                            d="M7 17 17 7M7 7h10v10"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </button>
                  </figure>
                ))}
              </div>
            ))}
          </div>
        </div>


      </div>

      {/* Minimal video instruction */}

      {isVideo && (
        <p className="mt-2 flex items-center gap-2 text-xs text-white/50 md:text-sm">
          <MuteIcon />
          Tap any video to watch with sound.
        </p>
      )}
    </section>
  );
}

/* Main highlights gallery */

export function HighlightsWall() {
  const [open, setOpen] = useState<number | null>(null);

  const openAt = (index: number) => {
    setOpen(index);

    track("gallery_open", {
      slot: highlights[index].id,
      kind: highlights[index].kind,
    });
  };

  return (
    <div className="space-y-10 md:space-y-14">
      {/* Automatic photo gallery */}

      <Filmstrip
        items={photos}
        kind="photo"
        lightboxOpen={open !== null}
        onOpen={openAt}
      />

      {/* Automatic muted video gallery */}

      <Filmstrip
        items={videos}
        kind="video"
        lightboxOpen={open !== null}
        onOpen={openAt}
      />

      {/* Archive footer */}

      <div className="flex flex-col items-start gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => openAt(0)}
          className="group inline-flex items-center gap-3 border-b-2 border-green pb-1 font-mono text-sm font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:text-green"
        >
          {home.highlights.cta}

          <span
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-1"
          >
            →
          </span>
        </button>

        <p className="text-sm text-white/60">
          {home.highlights.note}
        </p>
      </div>

      <Lightbox
        index={open}
        onClose={() => setOpen(null)}
        onIndex={setOpen}
      />
    </div>
  );
}
