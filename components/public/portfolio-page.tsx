"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowRight, Camera } from "lucide-react";
import { useEffect, useState } from "react";
import { PublicPageShell } from "@/components/public/public-page-shell";
import { StoriesSection } from "@/components/sam/StoriesSection";
import { usePublicStudio } from "@/hooks/use-public-studio";

export function PortfolioPage() {
  const { events, categories, settings, connectionError } = usePublicStudio();
  const portfolioHeroImages = settings.portfolioHeroImages ?? [];
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);

  useEffect(() => {
    if (portfolioHeroImages.length <= 1) return;
    const intervalId = window.setInterval(() => {
      setHeroSlideIndex((prev) => (prev + 1) % portfolioHeroImages.length);
    }, 2000);
    const totalPhotographs = events.reduce((total, event) => total + event.photos.length, 0);

  return () => window.clearInterval(intervalId);
  }, [portfolioHeroImages.length]);

  const currentHeroImage =
    portfolioHeroImages.length > 0
      ? portfolioHeroImages[heroSlideIndex % portfolioHeroImages.length]
      : "";

  const totalPhotographs = events.reduce((total, event) => total + event.photos.length, 0);

  return (
    <PublicPageShell settings={settings} className="public-page-shell portfolio-page">
      <section className="portfolio-page-intro section-wrap">
        <div className="portfolio-hero-copy">
          <p className="section-kicker mono">SAM STUDIO <span>/</span> PORTFOLIO</p>
          <h1>Stories, still<br /><em>unfolding.</em></h1>
          <p>
            A curated collection of celebrations, portraits, and quiet in-between moments,
            photographed with care in Puducherry and beyond.
          </p>

          <div className="portfolio-hero-actions">
            <Link href="/contact" className="portfolio-hero-cta">
              Inquire for Your Date <ArrowRight size={15} />
            </Link>
            <a href="#stories" className="text-link">
              Explore Stories <ArrowDownRight size={15} />
            </a>
          </div>

          <dl className="portfolio-hero-stats">
            <div>
              <dt className="mono">STORIES</dt>
              <dd>{String(events.length).padStart(2, "0")}</dd>
            </div>
            <div>
              <dt className="mono">PHOTOGRAPHS</dt>
              <dd>{String(totalPhotographs).padStart(2, "0")}</dd>
            </div>
            <div>
              <dt className="mono">STUDIO</dt>
              <dd>Puducherry</dd>
            </div>
          </dl>
        </div>

        <div className="portfolio-hero-showcase">
          {currentHeroImage ? (
            <div className="portfolio-hero-feature-card">
              <Image
                key={currentHeroImage}
                src={currentHeroImage}
                alt="Sam Studio portfolio highlight"
                fill
                sizes="(max-width: 900px) 100vw, 44vw"
                priority
                unoptimized
              />
              {portfolioHeroImages.length > 1 && (
                <span className="portfolio-hero-slide-badge mono">
                  {String((heroSlideIndex % portfolioHeroImages.length) + 1).padStart(2, "0")} /{" "}
                  {String(portfolioHeroImages.length).padStart(2, "0")}
                </span>
              )}
            </div>
          ) : (
            <div className="portfolio-hero-placeholder">
              <Camera size={22} strokeWidth={1.4} />
              <p className="mono">SAM STUDIO ARCHIVE</p>
              <span>Editorial weddings, portraits, and timeless celebrations.</span>
            </div>
          )}
        </div>
      </section>

      {connectionError && <p className="portfolio-connection-notice" role="status">{connectionError}</p>}
      <div id="stories">
        <StoriesSection
          stories={events}
          categories={categories}
          showViewAllLink={false}
        />
      </div>
    </PublicPageShell>
  );
}
