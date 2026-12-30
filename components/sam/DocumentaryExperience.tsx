"use client";

import { motion } from "framer-motion";
import { PhoneCall } from "lucide-react";

export function DocumentaryExperience({
  phone,
  onEnquire
}: {
  phone: string;
  onEnquire: () => void;
}) {
  return (
    <section
      id="documentary"
      className="relative flex min-h-[78vh] items-center overflow-hidden bg-charcoal py-28 text-ivory"
    >
      {/* Atmospheric background photograph with slow parallax feel */}
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=80"
          alt="Wedding documentary cinematography backdrop"
          loading="lazy"
          className="h-full w-full object-cover opacity-25 grayscale"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal via-charcoal/70 to-charcoal" />
      </div>

      <div className="editorial-container relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-4xl"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.36em] text-gold">
            Signature Wedding Documentary Films
          </p>

          <h2 className="mt-6 font-serif text-4xl font-light uppercase leading-[0.98] tracking-editorial text-ivory sm:text-6xl lg:text-[5rem]">
            YOUR WEDDING.{" "}
            <span className="italic text-gold">YOUR STORY.</span>{" "}
            YOUR FILM.
          </h2>

          <p className="mx-auto mt-8 max-w-2xl text-sm leading-relaxed text-ivory/75 sm:text-base">
            Beyond highlight reels, SAM STUDIO crafts intimate 10 to 15 minute Wedding Documentary Films — weaving together pre-wedding family conversations, sacred rituals, live ambient vows, and cinema-grade storytelling you will pass down for generations.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onEnquire}
              className="inline-flex items-center gap-3 bg-gold px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-charcoal transition-colors hover:bg-gold-light"
            >
              <PhoneCall size={15} />
              Call to Enquire
            </button>
            {phone && (
              <a
                href={`tel:${phone.replace(/\s+/g, "")}`}
                className="border border-ivory/30 px-8 py-4 font-mono text-[11px] uppercase tracking-[0.2em] text-ivory transition-colors hover:border-gold hover:text-gold"
              >
                {phone}
              </a>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
