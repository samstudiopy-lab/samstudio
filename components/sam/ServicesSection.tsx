"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import type { ServiceRecord } from "@/types/content";

interface ServicesSectionProps {
  services: ServiceRecord[];
  onEnquireService: (serviceTitle: string) => void;
}

export function ServicesSection({
  services,
  onEnquireService
}: ServicesSectionProps) {
  const [activeService, setActiveService] = useState<ServiceRecord | null>(null);

  return (
    <section
      id="services"
      className="border-t border-charcoal/10 bg-ivory py-24 text-charcoal sm:py-32"
    >
      <div className="editorial-container">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-dark">
              Our Craft &amp; Offerings
            </p>
            <h2 className="mt-3 font-serif text-4xl font-normal leading-[1.02] tracking-editorial sm:text-6xl">
              Photography &amp; Cinema <em className="italic text-gold-dark">Services.</em>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-soft-grey">
            From sacred morning vows to intimate studio portraiture, each commission is tailored with editorial restraint and emotional depth.
          </p>
        </div>

        {/* Creative Editorial Grid (staggered spans & aspect ratios) */}
        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-12">
          {services.map((service, index) => {
            const isHeroSpan = index % 5 === 0;
            const isMediumSpan = index % 5 === 1 || index % 5 === 2;
            const colClass = isHeroSpan
              ? "md:col-span-7"
              : isMediumSpan
                ? "md:col-span-5"
                : index % 2 === 0
                  ? "md:col-span-6"
                  : "md:col-span-6 md:mt-12";

            const aspectClass = isHeroSpan
              ? "aspect-[16/10]"
              : isMediumSpan
                ? "aspect-[4/5]"
                : "aspect-[3/2]";

            return (
              <motion.article
                key={service.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.7, delay: (index % 3) * 0.08 }}
                className={`group flex flex-col ${colClass}`}
              >
                <button
                  type="button"
                  onClick={() => setActiveService(service)}
                  className={`relative w-full overflow-hidden bg-charcoal/5 text-left ${aspectClass}`}
                >
                  {service.coverImage ? (
                    <img
                      src={service.coverImage}
                      alt={service.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-charcoal/10 font-serif text-xl text-soft-grey">
                      SAM STUDIO
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/65 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-80" />
                  <span className="absolute left-5 top-5 font-mono text-[10px] uppercase tracking-[0.25em] text-ivory/90">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </button>

                <div className="mt-5 flex items-start justify-between gap-4 border-b border-charcoal/15 pb-5">
                  <div>
                    <h3 className="font-serif text-2xl font-normal tracking-tight text-charcoal sm:text-3xl">
                      {service.title}
                    </h3>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-soft-grey">
                      {service.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveService(service)}
                    className="mt-1 inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal transition-colors hover:text-gold-dark"
                  >
                    Explore Service
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Service Detail Modal */}
      <AnimatePresence>
        {activeService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-charcoal/85 p-4 backdrop-blur-sm"
            onClick={() => setActiveService(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative grid max-h-[90vh] w-full max-w-4xl overflow-hidden bg-ivory text-charcoal shadow-2xl md:grid-cols-2"
            >
              <button
                type="button"
                onClick={() => setActiveService(null)}
                aria-label="Close service details"
                className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center bg-ivory/90 text-charcoal hover:bg-gold"
              >
                <X size={18} />
              </button>

              <div className="relative aspect-[4/3] bg-charcoal md:aspect-auto">
                {activeService.coverImage && (
                  <img
                    src={activeService.coverImage}
                    alt={activeService.title}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <div className="flex flex-col justify-between p-8 sm:p-10">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-gold-dark">
                    SAM STUDIO Service
                  </p>
                  <h3 className="mt-3 font-serif text-3xl font-normal text-charcoal sm:text-4xl">
                    {activeService.title}
                  </h3>
                  <p className="mt-5 text-sm leading-relaxed text-soft-grey">
                    {activeService.description}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-soft-grey">
                    Available as a standalone commission or tailored within our Silver, Gold, Platinum, and Diamond wedding collections.
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap gap-3 border-t border-charcoal/10 pt-6">
                  <button
                    type="button"
                    onClick={() => {
                      const title = activeService.title;
                      setActiveService(null);
                      onEnquireService(title);
                    }}
                    className="bg-charcoal px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-gold hover:text-charcoal"
                  >
                    Enquire About This Service
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
