"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ChevronDown, Play, Quote } from "lucide-react";
import type { FaqRecord, TestimonialRecord } from "@/types/content";

export function TestimonialsSection({ testimonials }: {
  testimonials: TestimonialRecord[];
}) {
  const [index, setIndex] = useState(0);
  const current = testimonials[index % Math.max(testimonials.length, 1)];

  if (!current) return null;

  const prev = () => setIndex((i) => (i - 1 + testimonials.length) % testimonials.length);
  const next = () => setIndex((i) => (i + 1) % testimonials.length);

  return (
    <section id="testimonials" className="bg-ivory py-24 text-charcoal sm:py-32">
      <div className="editorial-container">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-dark">
              Client Testimonials
            </p>
            <h2 className="mt-3 font-serif text-4xl font-normal leading-[1.02] tracking-editorial sm:text-6xl">
              Words That Mean <em className="italic text-gold-dark">Everything.</em>
            </h2>
          </div>

          {testimonials.length > 1 && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous testimonial"
                className="inline-flex h-11 w-11 items-center justify-center border border-charcoal/25 text-charcoal transition-colors hover:border-gold hover:bg-gold"
              >
                <ArrowLeft size={16} />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next testimonial"
                className="inline-flex h-11 w-11 items-center justify-center border border-charcoal/25 text-charcoal transition-colors hover:border-gold hover:bg-gold"
              >
                <ArrowRight size={16} />
              </button>
            </div>
          )}
        </div>

        <div className="mt-14 border-t border-charcoal/15 pt-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45 }}
              className="grid items-center gap-10 lg:grid-cols-12"
            >
              <div className="lg:col-span-4">
                <div className="relative mx-auto aspect-[4/5] w-full max-w-[280px] overflow-hidden rounded-xl bg-charcoal/5 lg:mx-0">
                  {current.photoUrl ? (
                    <img
                      src={current.photoUrl}
                      alt={`Photo shared by ${current.clientName}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col justify-between bg-charcoal p-8 text-ivory">
                      <Quote size={36} className="text-gold" strokeWidth={1.1} />
                      <div>
                        <span className="font-serif text-8xl font-light text-gold">
                          {current.clientName.trim().charAt(0).toUpperCase()}
                        </span>
                        {current.eventType && (
                          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/65">
                            {current.eventType}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                  {current.videoUrl && (
                    <a
                      href={current.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute bottom-4 left-4 inline-flex items-center gap-2 bg-charcoal/85 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory hover:bg-gold hover:text-charcoal"
                    >
                      <Play size={12} /> Video Testimonial
                    </a>
                  )}
                </div>
              </div>

              <div className="lg:col-span-8">
                <Quote size={34} className="text-gold" strokeWidth={1.25} />
                <blockquote className="mt-6 font-serif text-2xl font-normal leading-relaxed text-charcoal sm:text-4xl">
                  &ldquo;{current.quote}&rdquo;
                </blockquote>

                <div className="mt-8 border-t border-charcoal/10 pt-6">
                  <p className="font-serif text-xl text-charcoal">{current.clientName}</p>
                  {current.eventType && (
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.22em] text-soft-grey">
                      {current.eventType}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

export function FaqSection({ faqs }: { faqs: FaqRecord[] }) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <section
      id="faq"
      className="border-t border-charcoal/10 bg-ivory py-24 text-charcoal sm:py-32"
    >
      <div className="editorial-container">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-dark">
              Frequently Asked
            </p>
            <h2 className="mt-3 font-serif text-4xl font-normal leading-[1.05] tracking-editorial sm:text-5xl">
              Questions &amp; <em className="italic text-gold-dark">Clarity.</em>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-soft-grey">
              Everything you need to know about our booking process, timelines, deliverables, and destination coverage.
            </p>
          </div>

          <div className="divide-y divide-charcoal/15 border-y border-charcoal/15 lg:col-span-8">
            {faqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id} className="py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span className="font-serif text-xl font-normal text-charcoal sm:text-2xl">
                      {faq.question}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-gold-dark transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pt-4 text-sm leading-relaxed text-soft-grey sm:text-base">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
