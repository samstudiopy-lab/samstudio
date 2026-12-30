"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Expand,
  MapPin,
  Pause,
  Play
} from "lucide-react";
import { format, parseISO } from "date-fns";
import type { EventDocument } from "@/types/event";

interface HeroShowcaseProps {
  event: EventDocument | null;
  isLoading: boolean;
  onInspectGallery: (event: EventDocument, photoIndex: number) => void;
  onExploreArchive: () => void;
}

const SLIDE_DURATION_MS = 6000;

export function HeroShowcase({
  event,
  isLoading,
  onInspectGallery,
  onExploreArchive
}: HeroShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const [slideState, setSlideState] = useState<{
    eventId: string | undefined;
    index: number;
  }>({ eventId: event?.id, index: 0 });
  const [isPaused, setIsPaused] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const photos = event?.photos ?? [];
  const totalSlides = photos.length;
  const activeSlide =
    slideState.eventId === event?.id && slideState.index < totalSlides
      ? slideState.index
      : 0;

  const setActiveSlide = useCallback(
    (updater: number | ((prev: number) => number)) => {
      setSlideState((prev) => {
        const current = prev.eventId === event?.id ? prev.index : 0;
        const nextIndex =
          typeof updater === "function" ? updater(current) : updater;
        return { eventId: event?.id, index: nextIndex };
      });
    },
    [event?.id]
  );

  const goNext = useCallback(() => {
    if (totalSlides <= 1) return;
    setActiveSlide((prev) => (prev + 1) % totalSlides);
  }, [setActiveSlide, totalSlides]);

  const goPrev = useCallback(() => {
    if (totalSlides <= 1) return;
    setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [setActiveSlide, totalSlides]);

  useEffect(() => {
    if (isPaused || totalSlides <= 1 || prefersReducedMotion) return undefined;
    const timer = window.setInterval(goNext, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [goNext, isPaused, prefersReducedMotion, totalSlides]);

  if (isLoading) {
    return (
      <section
        id="showcase"
        aria-label="Loading featured event"
        className="relative h-[calc(100svh-4rem)] min-h-[580px] w-full overflow-hidden border-b border-hairline bg-canvas"
      >
        <div className="shimmer-surface h-full w-full" />
        <div className="absolute inset-x-0 bottom-12 mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
          <div className="h-4 w-36 rounded bg-surface-hover" />
          <div className="mt-4 h-12 w-full max-w-2xl rounded bg-surface-hover" />
          <div className="mt-4 h-4 w-72 rounded bg-surface-hover" />
        </div>
      </section>
    );
  }

  if (!event || totalSlides === 0) {
    return (
      <section
        id="showcase"
        className="relative flex min-h-[520px] items-center justify-center border-b border-hairline bg-canvas px-6 py-24 text-center"
      >
        <div className="max-w-lg">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            ARCHIVE STANDBY
          </p>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-editorial text-ink sm:text-5xl">
            Awaiting First Transmission
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Publish an event from the companion mobile studio to populate the
            live editorial showcase automatically.
          </p>
        </div>
      </section>
    );
  }

  const currentPhoto = photos[activeSlide] ?? photos[0];
  const formattedDate = format(parseISO(event.eventDate), "dd MMMM yyyy");
  const counterText = `${String(activeSlide + 1).padStart(2, "0")} / ${String(
    totalSlides
  ).padStart(2, "0")}`;

  return (
    <section
      id="showcase"
      aria-label={`Featured event: ${event.title}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative h-[calc(100svh-4rem)] min-h-[600px] max-h-[920px] w-full overflow-hidden border-b border-hairline bg-[#09090B]"
    >
      {/* Full-bleed Crossfade + Ken Burns Stage */}
      <div className="absolute inset-0">
        <AnimatePresence mode="sync">
          <motion.div
            key={currentPhoto.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.85, ease: "easeOut" }}
            className="absolute inset-0"
          >
            {brokenImages[currentPhoto.id] ? (
              <div className="flex h-full w-full items-center justify-center bg-[#111113] font-mono text-xs text-zinc-400">
                IMAGE UNAVAILABLE — {currentPhoto.alt}
              </div>
            ) : (
              <Image
                src={currentPhoto.url}
                alt={currentPhoto.alt}
                fill
                priority
                sizes="100vw"
                onError={() =>
                  setBrokenImages((prev) => ({
                    ...prev,
                    [currentPhoto.id]: true
                  }))
                }
                className={`object-cover object-center ${
                  prefersReducedMotion ? "" : "animate-ken-burns"
                }`}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* High-contrast editorial scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/45 to-[#09090B]/30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#09090B]/85 via-[#09090B]/35 to-transparent"
        />
      </div>

      {/* Top Precision Hairline Progress Bars */}
      <div className="relative z-10 mx-auto max-w-[1600px] px-4 pt-5 sm:px-6 lg:px-10">
        <div
          role="tablist"
          aria-label="Hero slide progress"
          className="grid gap-1.5"
          style={{
            gridTemplateColumns: `repeat(${totalSlides}, minmax(0, 1fr))`
          }}
        >
          {photos.map((photo, idx) => {
            const isActive = idx === activeSlide;
            const isPast = idx < activeSlide;
            return (
              <button
                key={photo.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`View slide ${idx + 1} of ${totalSlides}`}
                onClick={() => setActiveSlide(idx)}
                className="group py-2 focus-visible:outline-none"
              >
                <div className="h-[2px] w-full overflow-hidden bg-white/20">
                  <div
                    className={`h-full transition-all ${
                      isActive
                        ? "bg-white duration-500"
                        : isPast
                        ? "w-full bg-white/75 duration-200"
                        : "w-0 bg-transparent duration-200"
                    }`}
                    style={{ width: isActive || isPast ? "100%" : "0%" }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Editorial Foreground Content */}
      <div className="relative z-10 mx-auto flex h-[calc(100%-3.5rem)] max-w-[1600px] flex-col justify-end px-4 pb-8 sm:px-6 sm:pb-10 lg:px-10 lg:pb-12">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          {/* Left 7 columns: Metadata, Headline, CTAs */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-300">
              <span className="border border-white/50 bg-white/10 px-2.5 py-0.5 text-white">
                {event.category}
              </span>
              <span className="tabular-nums">{formattedDate}</span>
              <span className="text-zinc-500">/</span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                {event.location}
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-semibold leading-[1.03] tracking-editorial text-[#FAFAFA] sm:text-5xl lg:text-6xl">
              {event.title}
            </h1>

            <p className="mt-4 max-w-measure text-sm leading-relaxed text-zinc-300 sm:text-base">
              {event.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onInspectGallery(event, activeSlide)}
                className="inline-flex h-11 items-center gap-2.5 rounded-md bg-white px-5 text-xs font-semibold uppercase tracking-[0.14em] text-black transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                Inspect Gallery
              </button>

              <button
                type="button"
                onClick={onExploreArchive}
                className="inline-flex h-11 items-center gap-2.5 rounded-md border border-white/30 bg-black/50 px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Explore Archive
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right 5 columns: Counter, Controls, Filmstrip */}
          <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs tabular-nums tracking-[0.14em] text-zinc-200">
                {counterText}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsPaused((prev) => !prev)}
                  aria-label={isPaused ? "Resume slideshow" : "Pause slideshow"}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/20 bg-black/45 text-zinc-200 backdrop-blur-sm transition-colors hover:border-[#C89B6E] hover:text-white"
                >
                  {isPaused ? (
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous slide"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/20 bg-black/45 text-zinc-200 backdrop-blur-sm transition-colors hover:border-[#C89B6E] hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next slide"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/20 bg-black/45 text-zinc-200 backdrop-blur-sm transition-colors hover:border-[#C89B6E] hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Interactive Bottom Filmstrip */}
            <div
              aria-label="Hero slide thumbnails"
              className="flex max-w-full items-center gap-1.5 overflow-x-auto pb-1"
            >
              {photos.map((photo, idx) => {
                const isActive = idx === activeSlide;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Select frame ${idx + 1}`}
                    aria-current={isActive ? "true" : undefined}
                    className={`relative h-11 w-14 shrink-0 overflow-hidden rounded-sm border transition-all ${
                      isActive
                        ? "border-white opacity-100 ring-1 ring-white"
                        : "border-white/20 opacity-55 hover:opacity-90"
                    }`}
                  >
                    <Image
                      src={photo.url}
                      alt={photo.alt}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
