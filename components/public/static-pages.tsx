"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AboutSection } from "@/components/site-sections";
import { ContactSection } from "@/components/public/public-sections";
import { PublicPageShell } from "@/components/public/public-page-shell";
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
  const { settings } = usePublicStudio();

  return (
    <PublicPageShell settings={settings}>
      <ContactSection settings={settings} showCaptureAnimation />
    </PublicPageShell>
  );
}
