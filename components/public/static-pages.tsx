"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AboutSection } from "@/components/site-sections";
import { PublicPageShell } from "@/components/public/public-page-shell";
import { BrandHeader } from "@/components/sam/BrandHeader";
import { ContactSection, LuxuryFooter } from "@/components/sam/ContactAndFooter";
import { DEFAULT_PACKAGES } from "@/components/sam/studio-defaults";
import { usePublicStudio } from "@/hooks/use-public-studio";

export function AboutPage() {
  const { settings } = usePublicStudio();

  return (
    <PublicPageShell settings={settings}>
      <AboutSection introduction={settings.introduction} />
      <div className="about-page-cta section-wrap">
        <Link className="text-link" href="/contact">Tell us your story <ArrowRight size={15} /></Link>
      </div>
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
