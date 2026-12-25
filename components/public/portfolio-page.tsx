"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useMemo, useState } from "react";
import { PortfolioCategories, eventUrl } from "@/components/public/public-sections";
import { PublicPageShell } from "@/components/public/public-page-shell";
import { StoriesSection } from "@/components/sam/StoriesSection";
import { usePublicStudio } from "@/hooks/use-public-studio";

export function PortfolioPage() {
  const { events, categories, settings, connectionError } = usePublicStudio();
  const featuredStories = useMemo(() => {
    const featuredEvents = events.filter((event) => event.isFeaturedInHero);
    return (featuredEvents.length > 0 ? featuredEvents : events).slice(0, 5);
  }, [events]);

  return (
    <PublicPageShell settings={settings} className="public-page-shell portfolio-page">
      <section className="portfolio-page-intro section-wrap">
        <p className="section-kicker mono">SAM STUDIO <span>/</span> PORTFOLIO</p>
        <h1>Stories, still<br /><em>unfolding.</em></h1>
        <p>A selection of celebrations and quiet in-between moments, photographed with care in Puducherry and beyond.</p>
        <Link href="/gallery" className="text-link">Browse the full gallery <ArrowRight size={15} /></Link>
      </section>

      {connectionError && <p className="portfolio-connection-notice" role="status">{connectionError}</p>}
      <StoriesSection stories={featuredStories} categories={categories} />
    </PublicPageShell>
  );
}

export function GalleryPage() {
  const { events, categories, settings, status, connectionError } = usePublicStudio();
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const categoryNames = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories]
  );
  const visibleEvents = useMemo(
    () => selectedCategoryId
      ? events.filter((event) => event.categoryId === selectedCategoryId)
      : events,
    [events, selectedCategoryId]
  );

  return (
    <PublicPageShell settings={settings} className="public-page-shell portfolio-page">
      <section className="portfolio-page-intro section-wrap">
        <p className="section-kicker mono">SAM STUDIO <span>/</span> GALLERY</p>
        <h1>Every story,<br /><em>in one place.</em></h1>
        <p>Browse the photographs and celebrations captured by Sam Studio in Puducherry and beyond.</p>
        <Link href="/contact" className="text-link">Plan your story <ArrowRight size={15} /></Link>
      </section>

      {connectionError && <p className="portfolio-connection-notice" role="status">{connectionError}</p>}
      <PortfolioCategories
        categories={categories}
        events={events}
        selectedCategoryId={selectedCategoryId}
        onSelect={setSelectedCategoryId}
      />

      <section id="events" className="portfolio-page-events section-wrap">
        <div className="portfolio-page-list-heading">
          <div>
            <p className="section-kicker mono">THE GALLERY</p>
            <h2>{selectedCategoryId ? categoryNames.get(selectedCategoryId) ?? "Selected stories" : "Every story"}</h2>
          </div>
          <span className="mono">{String(visibleEvents.length).padStart(2, "0")} STORIES</span>
        </div>
        {visibleEvents.length > 0 ? (
          <div className="portfolio-page-grid">
            {visibleEvents.map((event) => (
              <Link className="portfolio-page-card" href={eventUrl(event)} key={event.id}>
                <div className="portfolio-page-card-image">
                  <Image
                    src={event.coverPhoto}
                    alt={event.title}
                    fill
                    sizes="(max-width: 650px) 100vw, (max-width: 1000px) 50vw, 33vw"
                    unoptimized
                  />
                  <span><ArrowUpRight size={18} /></span>
                </div>
                <div className="portfolio-page-card-caption">
                  <p className="mono">{categoryNames.get(event.categoryId) ?? "SAM STUDIO"} <span>/</span> {format(parseISO(event.eventDate), "dd MMM yyyy")}</p>
                  <h3>{event.title}</h3>
                  {event.location && <span>{event.location}</span>}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="public-empty-note">
            {status === "syncing" ? "Loading the collection…" : "No published stories in this collection yet."}
          </p>
        )}
      </section>

    </PublicPageShell>
  );
}
