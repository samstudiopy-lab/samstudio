"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { BrandHeader } from "@/components/sam/BrandHeader";
import { LuxuryFooter } from "@/components/sam/ContactAndFooter";
import { DEFAULT_PACKAGES } from "@/components/sam/studio-defaults";
import { usePublicStudio } from "@/hooks/use-public-studio";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80";

export function PackageListingPage() {
  const { packages, settings } = usePublicStudio();
  const availablePackages = packages.length > 0 ? packages : DEFAULT_PACKAGES;

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <BrandHeader studioName={settings.studioName || "SAM STUDIO"} />
      <main className="pb-24 pt-32 sm:pt-40">
        <section className="editorial-container">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold-dark">
              SAM STUDIO · WEDDING COLLECTIONS
            </p>
            <h1 className="mt-5 font-serif text-4xl font-normal leading-tight tracking-editorial sm:text-6xl">
              Find the collection that
              <span className="block italic text-gold-dark">fits your story.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-soft-grey sm:text-base">
              Explore our photography and cinematography packages, thoughtfully
              created to preserve every part of your celebration.
            </p>
          </div>

          <div className="mt-14 space-y-8 sm:mt-20">
            {availablePackages.map((pkg, index) => (
              <article
                key={pkg.id}
                className="grid overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm lg:grid-cols-2"
              >
                <div className="relative min-h-64 bg-charcoal/5 sm:min-h-80">
                  <Image
                    src={pkg.coverImage || FALLBACK_IMAGE}
                    alt={pkg.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                    unoptimized
                  />
                  <span className="absolute left-5 top-5 bg-ivory px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-charcoal">
                    Collection {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="flex flex-col p-6 sm:p-9 lg:p-10">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold-dark">
                        Wedding photography &amp; cinema
                      </p>
                      <h2 className="mt-3 font-serif text-3xl font-normal text-charcoal sm:text-4xl">
                        {pkg.title}
                      </h2>
                    </div>
                    <p className="font-serif text-xl italic text-gold-dark">
                      {pkg.price || "Price on Request"}
                    </p>
                  </div>

                  {pkg.description && (
                    <p className="mt-4 text-sm leading-relaxed text-soft-grey">
                      {pkg.description}
                    </p>
                  )}

                  {pkg.includedServices.length > 0 && (
                    <ul className="mt-6 grid gap-3 border-t border-charcoal/10 pt-6 sm:grid-cols-2">
                      {pkg.includedServices.map((service) => (
                        <li
                          key={service}
                          className="flex items-start gap-2.5 text-sm text-charcoal/85"
                        >
                          <Check
                            size={15}
                            className="mt-0.5 shrink-0 text-gold-dark"
                          />
                          <span>{service}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <Link
                    href={`/packages/${encodeURIComponent(pkg.id)}`}
                    className="mt-7 inline-flex items-center justify-center gap-2 self-start rounded-full bg-gold px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal transition-colors hover:bg-gold-light"
                  >
                    Explore package <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
      <LuxuryFooter settings={settings} />
    </div>
  );
}
