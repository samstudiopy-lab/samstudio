"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, MessageCircle } from "lucide-react";
import { BrandHeader } from "@/components/sam/BrandHeader";
import { LuxuryFooter } from "@/components/sam/ContactAndFooter";
import { usePublicStudio } from "@/hooks/use-public-studio";
import { DEFAULT_PACKAGES, getWhatsAppHref } from "@/components/sam/studio-defaults";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85";

export function PackageDetailPage({ packageId }: { packageId: string }) {
  const { packages, settings } = usePublicStudio();
  const availablePackages = packages.length > 0 ? packages : DEFAULT_PACKAGES;
  const selectedPackage = availablePackages.find((item) => item.id === packageId);

  if (!selectedPackage) {
    return (
      <div className="min-h-screen bg-ivory text-charcoal">
        <BrandHeader studioName={settings.studioName || "SAM STUDIO"} />
        <main className="editorial-container flex min-h-[70vh] flex-col items-start justify-center pt-24">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-gold-dark">
            Package unavailable
          </p>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl">
            This package could not be found.
          </h1>
          <Link
            href="/#packages"
            className="mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold-dark"
          >
            <ArrowLeft size={15} /> Back to packages
          </Link>
        </main>
        <LuxuryFooter settings={settings} />
      </div>
    );
  }

  const otherPackages = availablePackages.filter((item) => item.id !== packageId);
  const whatsappHref = getWhatsAppHref(
    settings.whatsapp,
    `Hello SAM STUDIO, I would like to enquire about the ${selectedPackage.title}.`
  );

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <BrandHeader studioName={settings.studioName || "SAM STUDIO"} />
      <main className="pb-24 pt-28 sm:pt-36">
        <section className="editorial-container">
          <Link
            href="/#packages"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-soft-grey transition-colors hover:text-gold-dark"
          >
            <ArrowLeft size={14} /> All packages
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:items-center">
            <div className="overflow-hidden rounded-2xl bg-charcoal/5">
              <div className="aspect-[4/3]">
                <img
                  src={selectedPackage.coverImage || FALLBACK_IMAGE}
                  alt={selectedPackage.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-gold-dark">
                Sam Studio · Wedding Collection
              </p>
              <h1 className="mt-4 font-serif text-4xl font-normal leading-tight tracking-editorial sm:text-6xl">
                {selectedPackage.title}
              </h1>
              <p className="mt-5 font-serif text-2xl italic text-gold-dark">
                {selectedPackage.price || "Price on Request"}
              </p>
              {selectedPackage.description && (
                <p className="mt-5 max-w-xl text-sm leading-relaxed text-soft-grey sm:text-base">
                  {selectedPackage.description}
                </p>
              )}

              {selectedPackage.includedServices.length > 0 && (
                <div className="mt-8 border-t border-charcoal/10 pt-6">
                  <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-charcoal">
                    Included in this collection
                  </h2>
                  <ul className="mt-5 space-y-3">
                    {selectedPackage.includedServices.map((service) => (
                      <li
                        key={service}
                        className="flex items-start gap-3 text-sm text-charcoal/85"
                      >
                        <Check
                          size={16}
                          className="mt-0.5 shrink-0 text-gold-dark"
                        />
                        <span>{service}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                {settings.whatsapp ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal transition-colors hover:bg-gold-light"
                  >
                    <MessageCircle size={15} /> Enquire on WhatsApp
                  </a>
                ) : (
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal transition-colors hover:bg-gold-light"
                  >
                    Enquire about this package <ArrowRight size={15} />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>

        {otherPackages.length > 0 && (
          <section className="editorial-container mt-20 border-t border-charcoal/10 pt-12">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-gold-dark">
              More collections
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {otherPackages.map((item) => (
                <Link
                  key={item.id}
                  href={`/packages/${encodeURIComponent(item.id)}`}
                  className="group rounded-xl border border-charcoal/10 bg-white p-6 transition-colors hover:border-gold"
                >
                  <span className="font-serif text-2xl text-charcoal transition-colors group-hover:text-gold-dark">
                    {item.title}
                  </span>
                  <span className="mt-2 block text-sm text-soft-grey">
                    {item.price || "Price on Request"}
                  </span>
                  <span className="mt-5 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-gold-dark">
                    Explore collection <ArrowRight size={13} />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <LuxuryFooter settings={settings} />
    </div>
  );
}
