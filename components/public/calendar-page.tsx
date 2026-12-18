"use client";

import { AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { EventLightbox } from "@/components/home-page";
import { EventExplorer } from "@/components/public/event-explorer";
import { LiveSyncStatus } from "@/components/public/public-sections";
import { PublicPageShell } from "@/components/public/public-page-shell";
import { usePublicStudio } from "@/hooks/use-public-studio";
import type { EventRecord } from "@/types/content";

interface PhotoLightbox {
  event: EventRecord;
  index: number;
}

export function CalendarPage() {
  const { events, categories, settings, status, connectionError } = usePublicStudio();
  const [lightbox, setLightbox] = useState<PhotoLightbox | null>(null);
  const closeLightbox = useCallback(() => setLightbox(null), []);
  const updateLightboxIndex = useCallback((index: number) => {
    setLightbox((current) => current ? { ...current, index } : null);
  }, []);
  const openPhoto = useCallback((event: EventRecord, index: number) => {
    setLightbox({ event, index });
  }, []);

  return (
    <PublicPageShell settings={settings} className="public-page-shell calendar-route-page">
      <section className="calendar-page-intro section-wrap">
        <p className="section-kicker mono"><span>SAM STUDIO</span> / STORY CALENDAR</p>
        <h1>Find a story<br /><em>by its day.</em></h1>
        <p>Choose a marked date to see the event details and photographs from that day. These are published stories, not live date availability.</p>
        <Link className="text-link" href="/contact">Ask about your date <ArrowRight size={15} /></Link>
      </section>
      {connectionError && <p className="calendar-connection-notice" role="status">{connectionError}</p>}
      <div className="calendar-page-live-status"><LiveSyncStatus status={status} /></div>
      <EventExplorer events={events} categories={categories} onOpenPhoto={openPhoto} />
      <AnimatePresence>
        {lightbox && (
          <EventLightbox
            item={lightbox}
            onClose={closeLightbox}
            onChange={updateLightboxIndex}
          />
        )}
      </AnimatePresence>
    </PublicPageShell>
  );
}
