"use client";

import { useCallback, useState } from "react";
import { usePublicStudio } from "@/hooks/use-public-studio";
import GlowCursor from "@/components/GlowCursor";
import { BrandHeader, StudioLoader } from "@/components/sam/BrandHeader";
import { HeroSection } from "@/components/sam/HeroSection";
import { AboutSection } from "@/components/sam/AboutSection";
import { PackagesSection } from "@/components/sam/PackagesSection";
import { StoriesSection } from "@/components/sam/StoriesSection";
import { FilmsSection } from "@/components/sam/FilmsSection";
import { DocumentaryExperience } from "@/components/sam/DocumentaryExperience";
import {
  OurJourneySection
} from "@/components/sam/InstagramAndJourney";
import { InstagramSection } from "@/components/sam/InstagramSection";
import {
  FaqSection,
  TestimonialsSection
} from "@/components/sam/TestimonialsAndFaq";
import {
  ContactSection,
  LuxuryFooter
} from "@/components/sam/ContactAndFooter";
import {
  DEFAULT_FAQS,
  DEFAULT_FILMS,
  DEFAULT_HERO_BANNERS,
  DEFAULT_PACKAGES,
  DEFAULT_STORIES
} from "@/components/sam/studio-defaults";

export default function HomePage() {
  const {
    events,
    categories,
    packages,
    testimonials,
    films,
    faqs,
    settings
  } = usePublicStudio();

  const [selectedPackage, setSelectedPackage] = useState("");

  const scrollToContactWithPackage = useCallback((label = "") => {
    if (label) setSelectedPackage(label);
    const el = document.getElementById("contact");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }, []);

  const heroBanners =
    settings.heroBanners.length > 0
      ? settings.heroBanners
      : settings.defaultHeroImage
        ? [settings.defaultHeroImage]
        : events.filter((e) => e.isFeaturedInHero).map((e) => e.coverPhoto).length > 0
          ? events.filter((e) => e.isFeaturedInHero).map((e) => e.coverPhoto)
          : DEFAULT_HERO_BANNERS;

  const activePackages = packages.length > 0 ? packages : DEFAULT_PACKAGES;
  const activeStories = events.length > 0 ? events : DEFAULT_STORIES;
  const activeFilms = films.length > 0 ? films : DEFAULT_FILMS;
  const activeFaqs = faqs.length > 0 ? faqs : DEFAULT_FAQS;

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <StudioLoader />

      <GlowCursor
        color="#C5A477"
        secondaryColor="#9F8054"
        intensity={0.55}
        trailWidth={2}
        linger={0.85}
        glow={0.55}
        hotspot={0.45}
        followSpeed={0.65}
        clickBurst
        quality="medium"
        theme="light"
        className="pointer-events-none !fixed inset-0 z-30 hidden md:block"
      />

      <BrandHeader studioName={settings.studioName || "SAM STUDIO"} />

      <main>
        {/* 1. Cinematic Hero Experience */}
        <HeroSection
          banners={heroBanners}
          headline={
            settings.heroHeadline ||
            "WE DON'T JUST CAPTURE MOMENTS.\nWE PRESERVE FOREVER."
          }
          supportingText={
            settings.introduction ||
            "Every love story deserves to be remembered beautifully. We transform your precious moments into timeless visual stories."
          }
        />

        {/* 2. Wedding Packages & Pricing */}
        <PackagesSection
          packages={activePackages}
          whatsappNumber={settings.whatsapp}
          onSelectPackage={(pkgTitle) => scrollToContactWithPackage(pkgTitle)}
        />

        {/* 3. About SAM STUDIO */}
        <AboutSection settings={settings} />

        {/* 4. Featured Wedding Stories */}
        <StoriesSection
          stories={activeStories}
          categories={categories}
          isSample={events.length === 0}
        />

        {/* 5. Cinematic Films */}
        <FilmsSection
          films={activeFilms}
          youtubeChannelUrl={settings.youtubeUrl}
        />

        {/* 6. Special Experience (Documentary Films) */}
        <DocumentaryExperience
          phone={settings.phone}
          onEnquire={() =>
            scrollToContactWithPackage("Wedding Documentary Film")
          }
        />

        {/* 7. Instagram Reels */}
        <InstagramSection instagramUrl={settings.instagramUrl} />

        {/* 8. Our Journey */}
        <OurJourneySection />

        {/* 9. Client Testimonials */}
        <TestimonialsSection
          testimonials={testimonials}
        />

        {/* 10. FAQ */}
        <FaqSection faqs={activeFaqs} />

        {/* 11. Contact & Booking */}
        <ContactSection
          key={selectedPackage}
          settings={settings}
          packages={activePackages}
          selectedPackage={selectedPackage}
        />
      </main>

      {/* 12. Premium Footer */}
      <LuxuryFooter settings={settings} />
    </div>
  );
}
