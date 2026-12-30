"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";

export interface EditorialTestimonial {
  id: string;
  clientName: string;
  roleOrContext: string;
  eventType: string;
  eventDate: string;
  location: string;
  quote: string;
  rating: number;
}

const TESTIMONIALS: EditorialTestimonial[] = [
  {
    id: "test-whitetown",
    clientName: "Arjun & Divya Natarajan",
    roleOrContext: "White Town Courtyard Wedding",
    eventType: "WEDDING",
    eventDate: "2026-12-21",
    location: "White Town, Pondicherry",
    quote:
      "Sam Studio captured the quiet warmth of our heritage courtyard reception without ever intruding on the evening. Seeing our first ten frames live on the archive before midnight was unforgettable.",
    rating: 5
  },
  {
    id: "test-promenade",
    clientName: "Meera Subramanian",
    roleOrContext: "Promenade Beachfront Engagement",
    eventType: "ENGAGEMENT",
    eventDate: "2026-12-18",
    location: "Goubert Avenue, Pondicherry",
    quote:
      "Their monochrome restraint and natural-light pacing feel timeless. Every photograph looks like a deliberate plate from a fine-art book rather than standard event coverage.",
    rating: 5
  },
  {
    id: "test-auroville",
    clientName: "Vikram & Ananya Rao",
    roleOrContext: "Auroville Cultural Gathering",
    eventType: "CULTURAL",
    eventDate: "2026-12-18",
    location: "Auroville, Puducherry",
    quote:
      "From golden hour to the final acoustic set, Sam Studio delivered calibrated, publication-ready frames directly to our family archive in real time.",
    rating: 5
  },
  {
    id: "test-ecr",
    clientName: "Karthik Sundaram",
    roleOrContext: "ECR Coastal Milestone",
    eventType: "PORTRAIT",
    eventDate: "2026-12-12",
    location: "East Coast Road, Pondicherry",
    quote:
      "Effortless presence, crisp contrast, and an archive experience our relatives across India and abroad are still revisiting every week.",
    rating: 5
  }
];

export function TestimonialsSection() {
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const featured = TESTIMONIALS[featuredIdx] ?? TESTIMONIALS[0];

  const handlePrev = () => {
    setFeaturedIdx(
      (prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
    );
  };

  const handleNext = () => {
    setFeaturedIdx((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  return (
    <section
      id="testimonials"
      aria-label="Client testimonials"
      className="border-t border-hairline bg-canvas"
    >
      <div className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-hairline pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
              04 / CLIENT PERSPECTIVES
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-editorial text-ink sm:text-5xl">
              Words from Pondicherry
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs tabular-nums tracking-[0.14em] text-muted">
              {String(featuredIdx + 1).padStart(2, "0")} /{" "}
              {String(TESTIMONIALS.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous testimonial"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-hairline bg-surface text-muted transition-colors hover:border-accent/60 hover:text-ink"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next testimonial"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-hairline bg-surface text-muted transition-colors hover:border-accent/60 hover:text-ink"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Featured Editorial Pull-Quote */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-lg border border-hairline bg-surface p-6 sm:p-10 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-canvas text-accent">
                  <Quote className="h-4 w-4" aria-hidden="true" />
                </span>
                <div
                  className="flex items-center gap-1"
                  aria-label={`Rated ${featured.rating} out of 5`}
                >
                  {Array.from({ length: featured.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-3.5 w-3.5 fill-accent text-accent"
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>

              <blockquote className="mt-8 font-display text-2xl font-normal leading-snug tracking-editorial text-ink sm:text-3xl">
                “{featured.quote}”
              </blockquote>
            </div>

            <div className="mt-10 flex flex-wrap items-end justify-between gap-4 border-t border-hairline pt-6">
              <div>
                <p className="font-display text-base font-semibold text-ink">
                  {featured.clientName}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  {featured.roleOrContext}
                </p>
              </div>
              <div className="text-right font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                <p className="text-accent">{featured.eventType}</p>
                <p className="mt-1 tabular-nums">
                  {featured.location} · {featured.eventDate}
                </p>
              </div>
            </div>
          </div>

          {/* Right 5 Columns: Clickable Index List */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            {TESTIMONIALS.map((item, idx) => {
              const isActive = idx === featuredIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFeaturedIdx(idx)}
                  aria-pressed={isActive}
                  className={`flex flex-col justify-between rounded-lg border p-5 text-left transition-colors ${
                    isActive
                      ? "border-accent bg-surface-hover"
                      : "border-hairline bg-surface hover:border-accent/50 hover:bg-surface-hover/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
                    <span className="text-accent">{item.eventType}</span>
                    <span className="tabular-nums text-muted">
                      {item.eventDate}
                    </span>
                  </div>
                  <p className="mt-2 font-display text-base font-medium text-ink">
                    {item.clientName}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                    “{item.quote}”
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
