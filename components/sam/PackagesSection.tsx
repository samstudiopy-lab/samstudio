"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, Check, Crown, Gem, MessageCircle, Sparkles, X } from "lucide-react";
import type { PackageRecord } from "@/types/content";
import { getWhatsAppHref } from "./studio-defaults";

interface PackagesSectionProps {
  packages: PackageRecord[];
  whatsappNumber: string;
  onSelectPackage: (packageTitle: string) => void;
}

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80"
];

function getPackageIcon(index: number) {
  switch (index) {
    case 0:
      return Sparkles;
    case 1:
      return Award;
    case 2:
      return Crown;
    default:
      return Gem;
  }
}

export function PackagesSection({
  packages,
  whatsappNumber,
  onSelectPackage
}: PackagesSectionProps) {
  const [selectedPkg, setSelectedPkg] = useState<PackageRecord | null>(null);

  const topPackages = packages.slice(0, 3);
  const flagshipPackage = packages[3];
  const extraPackages = packages.slice(4);

  const renderWhatsAppLink = (pkgTitle: string, variant: "subtle" | "solid" = "subtle") => {
    const href = getWhatsAppHref(
      whatsappNumber,
      `Hello SAM STUDIO, I would like to enquire about the ${pkgTitle}.`
    );

    if (whatsappNumber) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={
            variant === "solid"
              ? "inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold/50 bg-transparent px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-gold-dark transition-colors hover:bg-gold hover:text-charcoal"
              : "inline-flex w-full items-center justify-center gap-2 rounded-full border border-charcoal/15 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal/75 transition-colors hover:border-gold hover:text-gold-dark"
          }
        >
          <MessageCircle size={13} />
          WhatsApp Enquiry
        </a>
      );
    }

    return (
      <button
        type="button"
        onClick={() => onSelectPackage(pkgTitle)}
        className={
          variant === "solid"
            ? "inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold/50 bg-transparent px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-gold-dark transition-colors hover:bg-gold hover:text-charcoal"
            : "inline-flex w-full items-center justify-center gap-2 rounded-full border border-charcoal/15 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal/75 transition-colors hover:border-gold hover:text-gold-dark"
        }
      >
        <MessageCircle size={13} />
        WhatsApp Enquiry
      </button>
    );
  };

  return (
    <section id="packages" className="bg-ivory py-24 text-charcoal sm:py-32">
      <div className="editorial-container">
        {/* Centered Header matching reference */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-charcoal/15 bg-white px-4 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-soft-grey shadow-sm">
            Pricing
          </span>
          <h2 className="mt-5 font-serif text-4xl font-normal leading-[1.05] tracking-editorial text-charcoal sm:text-6xl">
            Plans That Fit Every
            <span className="block italic text-gold-dark">Wedding Style</span>
          </h2>
        </div>

        {/* Upper 3-Column Tiered Cards (Silver, Gold [Best Deal], Platinum) */}
        <div className="mx-auto mt-16 grid max-w-6xl items-center gap-7 lg:grid-cols-3">
          {topPackages.map((pkg, idx) => {
            const isBestDeal = idx === 1 || pkg.title.toLowerCase().includes("gold");
            const Icon = getPackageIcon(idx);
            const previewImage = pkg.coverImage || FALLBACK_IMAGES[idx] || FALLBACK_IMAGES[0];

            return (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.65, delay: idx * 0.08 }}
                className={`relative flex flex-col overflow-hidden rounded-2xl bg-white transition-shadow duration-300 ${
                  isBestDeal
                    ? "border-2 border-gold shadow-2xl lg:-my-4"
                    : "border border-charcoal/10 shadow-lg hover:shadow-xl"
                }`}
              >
                {isBestDeal && (
                  <div className="bg-gold py-1.5 text-center font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-charcoal">
                    Best Deal
                  </div>
                )}

                <div className="flex flex-1 flex-col p-7 sm:p-8">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
                      <Icon size={14} />
                    </span>
                    <h3 className="font-serif text-xl font-medium text-gold-dark sm:text-2xl">
                      {pkg.title}
                    </h3>
                  </div>

                  <p className="mt-4 font-serif text-3xl font-normal tracking-tight text-charcoal sm:text-4xl">
                    {pkg.price ? pkg.price : "Price on Request"}
                  </p>

                  {pkg.description && (
                    <p className="mt-3 text-xs leading-relaxed text-soft-grey sm:text-sm">
                      {pkg.description}
                    </p>
                  )}

                  {/* Editorial Visual Preview */}
                  <div className="mt-6 overflow-hidden rounded-xl bg-ivory">
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      <img
                        src={previewImage}
                        alt={pkg.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                      />
                    </div>
                  </div>

                  {/* Primary Gold Pill Button + WhatsApp */}
                  <div className="mt-6 space-y-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedPkg(pkg)}
                      className="w-full rounded-full bg-gold px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal shadow-sm transition-colors hover:bg-gold-light"
                    >
                      More Details
                    </button>
                    {renderWhatsAppLink(pkg.title, isBestDeal ? "solid" : "subtle")}
                  </div>

                  {/* Inline checklist shown prominently on the Best Deal center card */}
                  {isBestDeal && pkg.includedServices.length > 0 && (
                    <ul className="mt-6 space-y-2.5 border-t border-charcoal/10 pt-6">
                      {pkg.includedServices.map((item, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-xs text-charcoal/85 sm:text-sm"
                        >
                          <Check size={14} className="mt-0.5 shrink-0 text-gold-dark" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Lower Horizontal Flagship Card (Diamond Package) */}
        {flagshipPackage && (
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.7 }}
            className="mx-auto mt-10 max-w-5xl rounded-3xl border border-charcoal/10 bg-[#EFECE5]/70 p-4 shadow-sm sm:p-6"
          >
            <div className="grid gap-8 rounded-2xl bg-white p-6 shadow-md md:grid-cols-12 md:p-8">
              {/* Left Column: Title, Price, Wide Image, Description */}
              <div className="flex flex-col justify-between md:col-span-6">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
                      <Gem size={14} />
                    </span>
                    <h3 className="font-serif text-xl font-medium text-gold-dark sm:text-2xl">
                      {flagshipPackage.title}
                    </h3>
                  </div>

                  <p className="mt-3 font-serif text-3xl font-normal tracking-tight text-charcoal sm:text-4xl">
                    {flagshipPackage.price ? flagshipPackage.price : "Price on Request"}
                  </p>

                  <div className="mt-5 overflow-hidden rounded-xl bg-ivory">
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      <img
                        src={flagshipPackage.coverImage || FALLBACK_IMAGES[3]}
                        alt={flagshipPackage.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                      />
                    </div>
                  </div>
                </div>

                {flagshipPackage.description && (
                  <p className="mt-5 text-xs leading-relaxed text-soft-grey sm:text-sm">
                    {flagshipPackage.description}
                  </p>
                )}
              </div>

              {/* Right Column: Full Checklist + Gold More Details + WhatsApp */}
              <div className="flex flex-col justify-between border-t border-charcoal/10 pt-6 md:col-span-6 md:border-l md:border-t-0 md:pl-8 md:pt-0">
                <ul className="space-y-3.5">
                  {flagshipPackage.includedServices.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 text-sm text-charcoal/90"
                    >
                      <Check size={15} className="mt-0.5 shrink-0 text-gold-dark" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedPkg(flagshipPackage)}
                    className="w-full rounded-full bg-gold px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal shadow-sm transition-colors hover:bg-gold-light"
                  >
                    More Details
                  </button>
                  {renderWhatsAppLink(flagshipPackage.title, "solid")}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Any additional packages added in Admin beyond the 4 */}
        {extraPackages.length > 0 && (
          <div className="mx-auto mt-10 grid max-w-6xl gap-6 md:grid-cols-2">
            {extraPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="flex flex-col justify-between rounded-2xl border border-charcoal/10 bg-white p-7 shadow-md"
              >
                <div>
                  <h3 className="font-serif text-2xl text-gold-dark">{pkg.title}</h3>
                  <p className="mt-2 font-serif text-2xl text-charcoal">
                    {pkg.price ? pkg.price : "Price on Request"}
                  </p>
                  {pkg.description && (
                    <p className="mt-2 text-xs text-soft-grey">{pkg.description}</p>
                  )}
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedPkg(pkg)}
                    className="rounded-full bg-gold px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal"
                  >
                    More Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Package Details Modal */}
      <AnimatePresence>
        {selectedPkg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-charcoal/80 p-4 backdrop-blur-sm"
            onClick={() => setSelectedPkg(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl rounded-2xl border border-gold/30 bg-ivory p-8 text-charcoal shadow-2xl sm:p-10"
            >
              <button
                type="button"
                onClick={() => setSelectedPkg(null)}
                aria-label="Close package details"
                className="absolute right-5 top-5 text-soft-grey hover:text-charcoal"
              >
                <X size={20} />
              </button>

              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-gold-dark">
                Package Breakdown
              </p>
              <h3 className="mt-2 font-serif text-3xl font-normal text-charcoal">
                {selectedPkg.title}
              </h3>
              <p className="mt-2 font-serif text-2xl italic text-gold-dark">
                {selectedPkg.price ? selectedPkg.price : "Custom Quote — Set in Admin"}
              </p>
              {selectedPkg.description && (
                <p className="mt-4 text-sm leading-relaxed text-soft-grey">
                  {selectedPkg.description}
                </p>
              )}

              <ul className="mt-6 space-y-3 border-t border-charcoal/10 pt-6">
                {selectedPkg.includedServices.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-charcoal/90">
                    <Check size={15} className="mt-0.5 shrink-0 text-gold-dark" />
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
                  className="rounded-full bg-gold px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal hover:bg-gold-light"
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
                    className="inline-flex items-center gap-2 rounded-full border border-charcoal/25 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal hover:border-gold hover:text-gold-dark"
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
