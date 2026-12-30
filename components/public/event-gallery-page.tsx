"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Camera } from "lucide-react";
import { format, parseISO } from "date-fns";
import { doc, onSnapshot } from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";
import { EventLightbox } from "@/components/home-page";
import { BrandHeader } from "@/components/sam/BrandHeader";
import { LuxuryFooter } from "@/components/sam/ContactAndFooter";
import { getFirebaseClient, getFirebaseClientStatus } from "@/lib/firebase/client";
import { defaultSiteSettings, parsePublishedEvent } from "@/hooks/use-public-studio";
import type { EventRecord } from "@/types/content";

export function EventGalleryPage({ eventId }: { eventId: string }) {
  const [event, setEvent] = useState<EventRecord | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [turnDirection, setTurnDirection] = useState<-1 | 1>(1);
  const [errorMessage, setErrorMessage] = useState("");
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      if (getFirebaseClientStatus() !== "configured") {
        setErrorMessage("This gallery is currently unavailable.");
        return;
      }
      try {
        const firebase = getFirebaseClient();
        if (!firebase) throw new Error("Firebase is not configured.");
        return onSnapshot(
          doc(firebase.db, "events", eventId),
          (snapshot) => {
            if (!active) return;
            const publishedEvent = snapshot.exists()
              ? parsePublishedEvent(snapshot.id, snapshot.data())
              : null;
            if (!publishedEvent) {
              setErrorMessage("This story is not available in the public archive.");
              return;
            }
            setEvent(publishedEvent);
          },
          (error) => {
            console.error("Could not load the public event gallery.", error);
            if (active) setErrorMessage("This gallery could not be loaded. Please try again later.");
          }
        );
      } catch (error) {
        console.error("Could not initialize the public event gallery.", error);
        if (active) setErrorMessage("This gallery could not be loaded. Please try again later.");
      }
    }).then((unsubscribe) => {
      if (typeof unsubscribe === "function") {
        if (active) cleanup = unsubscribe;
        else unsubscribe();
      }
    });
    let cleanup: (() => void) | undefined;
    return () => {
      active = false;
      cleanup?.();
    };
  }, [eventId]);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const changeLightbox = useCallback((index: number) => setLightboxIndex(index), []);

  if (errorMessage) {
    return (
      <main className="event-detail-shell pt-20" data-theme="dark">
        <BrandHeader studioName="SAM STUDIO" />
        <Link className="event-back-link" href="/portfolio"><ArrowLeft size={15} /> Back to portfolio</Link>
        <div className="event-detail-message"><p className="section-kicker mono">SAM STUDIO / PORTFOLIO</p><h1>This story is out of frame.</h1><p>{errorMessage}</p></div>
        <LuxuryFooter settings={defaultSiteSettings} />
      </main>
    );
  }
  if (!event) {
    return (
      <main className="event-detail-shell pt-20" data-theme="dark">
        <BrandHeader studioName="SAM STUDIO" />
        <Link className="event-back-link" href="/portfolio"><ArrowLeft size={15} /> Back to portfolio</Link>
        <p className="event-detail-loading" role="status">Opening the story…</p>
        <LuxuryFooter settings={defaultSiteSettings} />
      </main>
    );
  }

  const photosPerSpread = 2;
  const spreadCount = Math.ceil(event.photos.length / photosPerSpread);
  const firstPhotoIndex = spreadIndex * photosPerSpread;
  const spreadPhotos = event.photos.slice(firstPhotoIndex, firstPhotoIndex + photosPerSpread);
  const displayTitle = event.title.replace(/\s-\s/g, " — ");

  return (
    <main className="event-detail-shell pt-20" data-theme="dark">
      <BrandHeader studioName="SAM STUDIO" />
      <section className="event-detail-intro">
        <Link className="event-back-link" href="/portfolio"><ArrowLeft size={15} /> BACK TO PORTFOLIO</Link>
        <p className="section-kicker mono">{format(parseISO(event.eventDate), "dd MMMM yyyy").toUpperCase()} · {event.location || "PUDUCHERRY"}</p>
        <h1>{displayTitle}</h1>
        <p>{event.description}</p>
        <span className="event-detail-count mono"><Camera size={14} /> {String(event.photos.length).padStart(2, "0")} PHOTOGRAPHS</span>
      </section>
      {spreadCount > 0 ? (
        <section className="event-album" aria-label={`${displayTitle} photo album`}>
          <div className="event-album-toolbar">
            <button
              type="button"
              className="event-album-control"
              onClick={() => {
                setTurnDirection(-1);
                setSpreadIndex((current) => Math.max(0, current - 1));
              }}
              disabled={spreadIndex === 0}
              aria-label="Turn to previous spread"
            >
              <ArrowLeft size={16} />
            </button>
            <p className="mono" role="status" aria-live="polite">
              PAGES {String(firstPhotoIndex + 1).padStart(2, "0")}–{String(Math.min(firstPhotoIndex + photosPerSpread, event.photos.length)).padStart(2, "0")}
              {" / "}{String(event.photos.length).padStart(2, "0")}
            </p>
            <button
              type="button"
              className="event-album-control"
              onClick={() => {
                setTurnDirection(1);
                setSpreadIndex((current) => Math.min(spreadCount - 1, current + 1));
              }}
              disabled={spreadIndex >= spreadCount - 1}
              aria-label="Turn to next spread"
            >
              <ArrowRight size={16} />
            </button>
          </div>
          <div className="event-album-scene">
            <AnimatePresence mode="wait" initial={false} custom={turnDirection}>
              <motion.div
                key={spreadIndex}
                className="event-detail-gallery event-album-spread"
                custom={turnDirection}
                variants={{
                  enter: (direction: -1 | 1) => ({
                    opacity: 0,
                    rotateY: direction === 1 ? -12 : 12,
                    x: direction === 1 ? 42 : -42
                  }),
                  center: { opacity: 1, rotateY: 0, x: 0 },
                  exit: (direction: -1 | 1) => ({
                    opacity: 0,
                    rotateY: direction === 1 ? 12 : -12,
                    x: direction === 1 ? -42 : 42
                  })
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: shouldReduceMotion ? 0 : 0.42, ease: "easeInOut" }}
              >
                {spreadPhotos.map((photo, offset) => {
                  const index = firstPhotoIndex + offset;
                  return (
                    <button
                      type="button"
                      className="event-detail-photo"
                      key={photo.id}
                      onClick={() => setLightboxIndex(index)}
                      aria-label={`Open photograph ${index + 1} of ${event.photos.length}`}
                    >
                      <Image
                        src={photo.url}
                        alt={photo.alt || `${event.title} — photograph ${index + 1}`}
                        fill
                        sizes="(max-width: 700px) 50vw, 50vw"
                        unoptimized
                        loading={index > 1 ? "lazy" : "eager"}
                      />
                      <span className="gallery-image-overlay">
                        <span className="mono">{String(index + 1).padStart(2, "0")} / {String(event.photos.length).padStart(2, "0")}</span>
                        <ArrowUpRight size={17} />
                      </span>
                    </button>
                  );
                })}
                {spreadPhotos.length === 1 && <div className="event-album-blank-page" aria-hidden="true" />}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>
      ) : (
        <p className="event-album-empty">Photographs will be added to this story soon.</p>
      )}
      <footer className="event-detail-footer">
        <Link href="/contact" className="text-link">Tell us your story <ArrowUpRight size={15} /></Link>
        <Link href="/" className="event-detail-logo">SAM <span>STUDIO</span></Link>
      </footer>
      <AnimatePresence>
        {lightboxIndex !== null && (
          <EventLightbox
            item={{ event, index: lightboxIndex }}
            onClose={closeLightbox}
            onChange={changeLightbox}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
