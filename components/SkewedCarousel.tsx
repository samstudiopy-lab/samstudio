"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";

export interface SkewedSlide {
  id: string;
  index: string;
  title: string;
  location: string;
  category: string;
  imageUrl: string;
}

const SKEWED_SLIDES: SkewedSlide[] = [
  {
    id: "skew-01",
    index: "01",
    title: "White Town Lime-Plaster Arches",
    location: "Rue Romain Rolland, Pondicherry",
    category: "ARCHITECTURE",
    imageUrl:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85"
  },
  {
    id: "skew-02",
    index: "02",
    title: "Promenade Twilight Reception",
    location: "Goubert Avenue, Pondicherry",
    category: "WEDDING",
    imageUrl:
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1000&q=85"
  },
  {
    id: "skew-03",
    index: "03",
    title: "Auroville Banyan Evening",
    location: "Auroville, Puducherry",
    category: "CULTURAL",
    imageUrl:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=85"
  },
  {
    id: "skew-04",
    index: "04",
    title: "Serenity Beach Dawn Portrait",
    location: "Kottakuppam, Pondicherry",
    category: "PORTRAIT",
    imageUrl:
      "https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=1000&q=85"
  },
  {
    id: "skew-05",
    index: "05",
    title: "Heritage Courtyard Banquet",
    location: "White Town, Puducherry",
    category: "GALA",
    imageUrl:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=85"
  }
];

export function SkewedCarousel() {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const [skewDeg, setSkewDeg] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const slideBy = (direction: -1 | 1) => {
    const nextIdx = Math.max(
      0,
      Math.min(SKEWED_SLIDES.length - 1, activeIndex + direction)
    );
    setActiveIndex(nextIdx);

    if (!prefersReducedMotion) {
      setSkewDeg(direction * -6);
      window.setTimeout(() => setSkewDeg(0), 260);
    }

    const track = trackRef.current;
    if (track) {
      const cardWidth = track.firstElementChild?.clientWidth ?? 340;
      track.scrollBy({
        left: direction * (cardWidth + 20),
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
    }
  };

  return (
    <section
      aria-label="Skewed editorial showcase"
      className="border-t border-hairline bg-canvas overflow-hidden"
    >
      <div className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-hairline pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
              SELECTED PLATES · PUDUCHERRY
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-editorial text-ink sm:text-5xl">
              Editorial Skewed Reel
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="mr-2 font-mono text-xs tabular-nums tracking-[0.14em] text-muted">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(SKEWED_SLIDES.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => slideBy(-1)}
              disabled={activeIndex === 0}
              aria-label="Slide left"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-hairline bg-surface text-ink transition-colors hover:border-accent disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => slideBy(1)}
              disabled={activeIndex === SKEWED_SLIDES.length - 1}
              aria-label="Slide right"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-hairline bg-surface text-ink transition-colors hover:border-accent disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Skewed Horizontal Carousel Track */}
        <div
          ref={trackRef}
          className="mt-10 flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory"
        >
          {SKEWED_SLIDES.map((slide, idx) => (
            <motion.article
              key={slide.id}
              onClick={() => setActiveIndex(idx)}
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                      skewX: skewDeg,
                      scale: activeIndex === idx ? 1 : 0.97
                    }
              }
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className={`group relative h-[420px] w-[300px] shrink-0 snap-start cursor-pointer overflow-hidden rounded-lg border transition-colors sm:h-[460px] sm:w-[360px] ${
                activeIndex === idx
                  ? "border-accent bg-surface"
                  : "border-hairline bg-surface opacity-85 hover:opacity-100"
              }`}
            >
              <Image
                src={slide.imageUrl}
                alt={slide.title}
                fill
                sizes="(max-width: 640px) 300px, 360px"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/20"
              />

              <div className="relative z-10 flex h-full flex-col justify-between p-5">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-200">
                  <span className="border border-white/30 bg-black/50 px-2 py-0.5 backdrop-blur-sm">
                    {slide.category}
                  </span>
                  <span className="tabular-nums">{slide.index}</span>
                </div>

                <div>
                  <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-300">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    {slide.location}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-medium tracking-editorial text-white">
                    {slide.title}
                  </h3>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
