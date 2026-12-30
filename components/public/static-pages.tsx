"use client";

import Link from "next/link";
import { ArrowRight, Camera, Film, MapPin, Sparkles } from "lucide-react";
import { PublicPageShell } from "@/components/public/public-page-shell";
import { AboutSection as EditorialAboutSection } from "@/components/sam/AboutSection";
import { BrandHeader } from "@/components/sam/BrandHeader";
import { ContactSection, LuxuryFooter } from "@/components/sam/ContactAndFooter";
import { DEFAULT_PACKAGES } from "@/components/sam/studio-defaults";
import { usePublicStudio } from "@/hooks/use-public-studio";

const STUDIO_DISCIPLINES = [
  {
    icon: Camera,
    kicker: "01 / PHOTOGRAPHY",
    title: "Candid & Editorial Stills",
    description:
      "We move quietly through your celebrations—preserving fleeting tears, laughter, and sacred traditions alongside magazine-grade couple portraits."
  },
  {
    icon: Film,
    kicker: "02 / CINEMATOGRAPHY",
    title: "Narrative Wedding Cinema",
    description:
      "Our filmmakers weave natural audio, vows, and ambient atmosphere into 4K documentary films that feel deeply personal every time you press play."
  },
  {
    icon: Sparkles,
    kicker: "03 / ARCHIVE",
    title: "Handcrafted Heirloom Albums",
    description:
      "From calibrated color grading to museum-grade fine-art spreads, every deliverable is finished to be held, framed, and passed down."
  }
];

export function AboutPage() {
  const { settings } = usePublicStudio();

  return (
    <PublicPageShell settings={settings}>
      <EditorialAboutSection settings={settings} />

      <section className="border-t border-charcoal/10 bg-[#F5F5F5] py-20 text-charcoal sm:py-24">
        <div className="editorial-container">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-dark">
              Our Craft &amp; Philosophy
            </p>
            <h2 className="mt-3 font-serif text-3xl font-normal leading-[1.08] tracking-editorial sm:text-5xl">
              Thoughtful storytelling,{" "}
              <em className="italic text-gold-dark">crafted to endure.</em>
            </h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {STUDIO_DISCIPLINES.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.kicker}
                  className="border border-charcoal/10 bg-ivory p-8 transition-colors hover:border-gold/60"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold-dark">
                      {item.kicker}
                    </span>
                    <Icon size={18} strokeWidth={1.5} className="text-gold-dark" />
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-normal text-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-soft-grey">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-6 border-t border-charcoal/15 pt-10 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3 text-sm text-soft-grey">
              <MapPin size={16} className="text-gold-dark" />
              <span>Based in Puducherry — available for celebrations across India &amp; worldwide.</span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-2 border border-charcoal/25 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-charcoal hover:bg-charcoal hover:text-ivory"
              >
                Explore Portfolio <ArrowRight size={14} />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 bg-charcoal px-6 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-gold hover:text-charcoal"
              >
                Book Your Life <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}

export function ContactPage() {
  const { settings, packages } = usePublicStudio();
  const activePackages = packages.length > 0 ? packages : DEFAULT_PACKAGES;

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <BrandHeader studioName={settings.studioName} />
      <main className="pt-20">
        <ContactSection
          settings={settings}
          packages={activePackages}
          selectedPackage=""
        />
      </main>
      <LuxuryFooter settings={settings} />
    </div>
  );
}
