"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Award, Check, Crown, MessageCircle, Sparkles } from "lucide-react";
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
      return Sparkles;
  }
}

export function PackagesSection({
  packages,
  whatsappNumber,
  onSelectPackage
}: PackagesSectionProps) {
  const topPackages = packages.slice(0, 3);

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
          <Link
            href="/packages"
            className="group mt-6 inline-flex min-h-11 items-center gap-2 px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-dark"
          >
            View all packages
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
            >
              →
            </span>
          </Link>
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
                    <Link
                      href={`/packages/${encodeURIComponent(pkg.id)}`}
                      className="inline-flex w-full justify-center rounded-full bg-gold px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal shadow-sm transition-colors hover:bg-gold-light"
                    >
                      Explore Package
                    </Link>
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

      </div>
    </section>
  );
}
