"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, MessageCircle, X } from "lucide-react";
import type { PackageRecord } from "@/types/content";
import { getWhatsAppHref } from "./studio-defaults";

interface PackagesSectionProps {
  packages: PackageRecord[];
  whatsappNumber: string;
  onSelectPackage: (packageTitle: string) => void;
}

export function PackagesSection({
  packages,
  whatsappNumber,
  onSelectPackage
}: PackagesSectionProps) {
  const [selectedPkg, setSelectedPkg] = useState<PackageRecord | null>(null);

  return (
    <section id="packages" className="bg-charcoal py-24 text-ivory sm:py-32">
      <div className="editorial-container">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold">
              Curated Collections
            </p>
            <h2 className="mt-3 font-serif text-4xl font-normal leading-[1.02] tracking-editorial text-ivory sm:text-6xl">
              Wedding Packages &amp; <em className="italic text-gold">Investment.</em>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ivory/65">
            Four thoughtfully structured collections. Every package can be bespoke-tailored to your rituals, destination, and timeline.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {packages.map((pkg, idx) => {
            const isSignature =
              pkg.title.toUpperCase().includes("DIAMOND") ||
              pkg.title.toUpperCase().includes("PLATINUM");
            const whatsappHref = getWhatsAppHref(
              whatsappNumber,
              `Hello SAM STUDIO, I would like to enquire about the ${pkg.title}.`
            );

            return (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.65, delay: idx * 0.08 }}
                className={`flex flex-col justify-between border p-8 transition-colors duration-300 ${
                  isSignature
                    ? "border-gold/45 bg-[#1D1C1A] hover:border-gold"
                    : "border-ivory/15 bg-[#1B1B1B] hover:border-ivory/35"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
                      Collection {String(idx + 1).padStart(2, "0")}
                    </span>
                    {pkg.title.toUpperCase().includes("DIAMOND") && (
                      <span className="border border-gold/50 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-gold">
                        Signature
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 font-serif text-2xl font-normal tracking-wide text-ivory">
                    {pkg.title}
                  </h3>

                  <p className="mt-3 font-serif text-xl italic text-gold-light">
                    {pkg.price ? pkg.price : "Price on Request"}
                  </p>

                  {pkg.description && (
                    <p className="mt-3 text-xs leading-relaxed text-ivory/65">
                      {pkg.description}
                    </p>
                  )}

                  <ul className="mt-6 space-y-3 border-t border-ivory/10 pt-6">
                    {pkg.includedServices.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-ivory/85">
                        <Check size={14} className="mt-1 shrink-0 text-gold" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex flex-col gap-2.5 pt-4">
                  <button
                    type="button"
                    onClick={() => setSelectedPkg(pkg)}
                    className="w-full border border-ivory/25 px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory transition-colors hover:border-gold hover:text-gold"
                  >
                    View Package Details
                  </button>

                  {whatsappNumber ? (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 bg-gold px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-charcoal transition-colors hover:bg-gold-light"
                    >
                      <MessageCircle size={14} />
                      WhatsApp Enquiry
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectPackage(pkg.title)}
                      className="inline-flex w-full items-center justify-center gap-2 bg-gold px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-charcoal transition-colors hover:bg-gold-light"
                    >
                      <MessageCircle size={14} />
                      WhatsApp Enquiry
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Package Details Modal */}
      <AnimatePresence>
        {selectedPkg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-charcoal/85 p-4 backdrop-blur-sm"
            onClick={() => setSelectedPkg(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl border border-gold/30 bg-[#1B1B1B] p-8 text-ivory shadow-2xl sm:p-10"
            >
              <button
                type="button"
                onClick={() => setSelectedPkg(null)}
                aria-label="Close package details"
                className="absolute right-5 top-5 text-ivory/70 hover:text-gold"
              >
                <X size={20} />
              </button>

              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-gold">
                Package Breakdown
              </p>
              <h3 className="mt-2 font-serif text-3xl font-normal text-ivory">
                {selectedPkg.title}
              </h3>
              <p className="mt-2 font-serif text-xl italic text-gold-light">
                {selectedPkg.price ? selectedPkg.price : "Custom Quote — Set in Admin"}
              </p>
              {selectedPkg.description && (
                <p className="mt-4 text-sm leading-relaxed text-ivory/70">
                  {selectedPkg.description}
                </p>
              )}

              <ul className="mt-6 space-y-3 border-t border-ivory/15 pt-6">
                {selectedPkg.includedServices.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-ivory/90">
                    <Check size={15} className="mt-0.5 shrink-0 text-gold" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const title = selectedPkg.title;
                    setSelectedPkg(null);
                    onSelectPackage(title);
                  }}
                  className="bg-gold px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-charcoal hover:bg-gold-light"
                >
                  Request This Package
                </button>
                {whatsappNumber && (
                  <a
                    href={getWhatsAppHref(
                      whatsappNumber,
                      `Hello SAM STUDIO, I would like to enquire about the ${selectedPkg.title}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-ivory/25 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-ivory hover:border-gold hover:text-gold"
                  >
                    <MessageCircle size={14} />
                    Chat on WhatsApp
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
