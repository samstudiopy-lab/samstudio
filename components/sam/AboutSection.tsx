"use client";

import { motion } from "framer-motion";
import type { SiteSettingsRecord } from "@/types/content";

export function AboutSection({ settings }: { settings: SiteSettingsRecord }) {
  const stats = [
    { label: "Weddings Captured", value: settings.statWeddings || "500+" },
    { label: "Happy Couples", value: settings.statCouples || "400+" },
    { label: "Years of Experience", value: settings.statYears || "10+" },
    { label: "Films Created", value: settings.statFilms || "250+" }
  ];

  const pillars = [
    {
      number: "01",
      title: "Documentary Honesty",
      detail: "Unscripted emotions, quiet glances, and authentic rituals captured as they unfold."
    },
    {
      number: "02",
      title: "Editorial Light",
      detail: "Timeless portraiture shaped by natural coastal light and considered composition."
    },
    {
      number: "03",
      title: "Heirloom Craft",
      detail: "Color-graded 4K cinema and archival fine-art albums built to outlast generations."
    }
  ];

  return (
    <section id="about" className="bg-ivory py-24 text-charcoal sm:py-32">
      <div className="editorial-container">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Asymmetrical dual image composition */}
          <div className="relative lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, clipPath: "inset(8% 0% 8% 0%)" }}
              whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="relative aspect-[4/5] w-[84%] overflow-hidden bg-charcoal/5"
            >
              <img
                src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=85"
                alt="Editorial wedding portrait captured by SAM STUDIO"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.85, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="relative -mt-28 ml-auto w-[58%] border-8 border-ivory bg-charcoal shadow-2xl sm:-mt-36"
            >
              <div className="aspect-[4/5] overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=85"
                  alt="Candid emotion during wedding ceremony"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
            </motion.div>
          </div>

          {/* Editorial copy */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-dark">
              About SAM STUDIO
            </p>
            <h2 className="mt-4 font-serif text-4xl font-normal leading-[1.02] tracking-editorial text-charcoal sm:text-6xl">
              Every Frame Has A <em className="italic text-gold-dark">Story.</em>
            </h2>

            <div className="mt-8 space-y-5 text-base leading-[1.85] text-soft-grey">
              <p>
                {settings.introduction ||
                  "SAM STUDIO is a creative photography and cinematography house dedicated to capturing unscripted emotions, intimate rituals, and unforgettable celebrations."}
              </p>
              <p>
                We approach every wedding with the eye of an editorial director and the sensitivity of a storyteller — blending fine-art portraiture, discreet candid observation, and atmospheric cinema so your photographs feel just as alive decades from now.
              </p>
            </div>

            {/* Studio pillars */}
            <div className="mt-10 grid gap-6 border-t border-charcoal/15 pt-8 sm:grid-cols-3">
              {pillars.map((pillar) => (
                <div key={pillar.number}>
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold-dark">
                    {pillar.number}
                  </span>
                  <h3 className="mt-1.5 font-serif text-xl font-normal text-charcoal">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-soft-grey">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>

            {/* Verified studio statistics */}
            <div className="mt-10 border-t border-charcoal/15 pt-8">
              <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
                {stats.map((item) => (
                  <div key={item.label}>
                    <p className="font-serif text-3xl font-light text-charcoal sm:text-4xl">
                      {item.value}
                    </p>
                    <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-soft-grey">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
