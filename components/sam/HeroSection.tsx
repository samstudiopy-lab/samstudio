"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownRight } from "lucide-react";

interface HeroSectionProps {
  banners: string[];
  headline: string;
  supportingText: string;
}

export function HeroSection({
  banners,
  headline,
  supportingText
}: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => window.clearInterval(interval);
  }, [banners.length]);

  const currentImage = banners[activeIndex % banners.length];
  const headlineLines = headline.split("\n").filter(Boolean);

  return (
    <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-charcoal text-ivory">
      {/* Crossfading cinematic photography */}
      <AnimatePresence mode="sync">
        {currentImage && (
          <motion.div
            key={currentImage}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1.01 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <img
              src={currentImage}
              alt="SAM STUDIO luxury wedding photography"
              className="h-full w-full object-cover object-center animate-ken-burns"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Atmospheric luxury vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/45 to-charcoal/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-charcoal/75 via-transparent to-transparent" />

      {/* Content */}
      <div className="editorial-container relative z-10 pb-16 pt-36 sm:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl"
        >
          <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.34em] text-gold">
            SAM STUDIO — Wedding Photography &amp; Cinematography
          </p>

          <h1 className="font-serif text-4xl font-light uppercase leading-[0.98] tracking-editorial text-ivory sm:text-6xl lg:text-[5.25rem]">
            {headlineLines.length > 0 ? (
              headlineLines.map((line, i) => (
                <span key={i} className={`block ${i === 1 ? "italic text-gold-light" : ""}`}>
                  {line}
                </span>
              ))
            ) : (
              <>
                <span className="block">WE DON&apos;T JUST CAPTURE MOMENTS.</span>
                <span className="block italic text-gold-light">WE PRESERVE FOREVER.</span>
              </>
            )}
          </h1>

          <p className="mt-7 max-w-xl text-sm leading-relaxed text-ivory/80 sm:text-base">
            {supportingText}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href="#stories"
              className="group inline-flex items-center gap-3 bg-gold px-7 py-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-charcoal transition-all hover:bg-gold-light"
            >
              Explore Our Stories
              <ArrowDownRight
                size={15}
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
              />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-3 border border-ivory/35 bg-charcoal/35 px-7 py-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-ivory backdrop-blur-sm transition-all hover:border-gold hover:text-gold"
            >
              Book Your Wedding
            </a>
          </div>
        </motion.div>

        {/* Bottom bar: slide indicators + scroll indicator */}
        <div className="mt-14 flex items-center justify-between border-t border-ivory/15 pt-6">
          <div className="flex items-center gap-2.5">
            {banners.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View hero frame ${idx + 1}`}
                className={`h-[2px] transition-all duration-500 ${
                  idx === activeIndex ? "w-10 bg-gold" : "w-4 bg-ivory/30 hover:bg-ivory/60"
                }`}
              />
            ))}
          </div>

          <a
            href="#about"
            className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-ivory/70 transition-colors hover:text-gold"
          >
            <span>Scroll to explore</span>
            <span className="block h-6 w-[1px] bg-gold/70" />
          </a>
        </div>
      </div>
    </section>
  );
}
