"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Download,
  Minus,
  Plus,
  X
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  AboutSection,
  HeroSection,
  IntroSection,
  SiteFooter,
  SiteHeader
} from "@/components/site-sections";
import {
  ContactSection,
  FeaturedEventsSection,
  GlobalSearch,
  InstagramFilmsSection,
  LiveSyncStatus,
  PackagesSection,
  ServicesSection,
  TestimonialsSection
} from "@/components/public/public-sections";
import { usePublicStudio } from "@/hooks/use-public-studio";
import type { EventRecord } from "@/types/content";

interface PhotoLightbox {
  event: EventRecord;
  index: number;
}

const themeEvent = "sam-studio-theme-change";

function subscribeToTheme(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(themeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(themeEvent, onChange);
  };
}

function getThemeSnapshot() {
  try {
    return window.localStorage.getItem("sam-studio-theme") === "light";
  } catch {
    return false;
  }
}

function getServerThemeSnapshot() {
  return false;
}

function saveThemePreference(isLight: boolean) {
  try {
    window.localStorage.setItem("sam-studio-theme", isLight ? "light" : "dark");
  } catch (error) {
    console.error("Could not save the selected color theme.", error);
  }
  window.dispatchEvent(new Event(themeEvent));
}

function countPhotos(value: number) {
  return String(value).padStart(2, "0");
}

export function EventLightbox({
  item,
  onClose,
  onChange
}: {
  item: PhotoLightbox;
  onClose: () => void;
  onChange: (index: number) => void;
}) {
  const [zoom, setZoom] = useState(1);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const currentPhoto = item.event.photos[item.index];

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onChange((item.index + 1) % item.event.photos.length);
      if (event.key === "ArrowLeft") {
        onChange((item.index - 1 + item.event.photos.length) % item.event.photos.length);
      }
      if (event.key === "+" || event.key === "=") setZoom((value) => Math.min(3, value + 0.25));
      if (event.key === "-") setZoom((value) => Math.max(1, value - 0.25));
    };
    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    document.querySelector<HTMLButtonElement>(".lightbox-close")?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      previouslyFocused?.focus();
    };
  }, [item.event.photos.length, item.index, onChange, onClose]);

  return (
    <motion.div
      className="lightbox"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Photos from ${item.event.title}`}
    >
      <motion.div
        className="lightbox-frame"
        initial={{ opacity: 0, scale: 0.96, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 10 }}
        transition={{ type: "spring", stiffness: 220, damping: 26 }}
        onClick={(event) => event.stopPropagation()}
        onTouchStart={(event) => setTouchStartX(event.touches[0]?.clientX ?? null)}
        onTouchEnd={(event) => {
          if (touchStartX === null) return;
          const movement = event.changedTouches[0]?.clientX;
          if (movement !== undefined && Math.abs(movement - touchStartX) > 45) {
            onChange((item.index + (movement < touchStartX ? 1 : -1) + item.event.photos.length) % item.event.photos.length);
          }
          setTouchStartX(null);
        }}
      >
        <div className="lightbox-image-viewport">
          <Image
            src={currentPhoto.url}
            alt={currentPhoto.alt || `${item.event.title} — photograph ${item.index + 1}`}
            fill
            loading="eager"
            sizes="(max-width: 760px) 100vw, 82vw"
            className="lightbox-image"
            unoptimized
            style={{ transform: `scale(${zoom})` }}
          />
        </div>
        <div className="lightbox-tools">
          <button className="icon-button" onClick={() => setZoom((value) => Math.max(1, value - 0.25))} aria-label="Zoom out" disabled={zoom <= 1}><Minus size={17} /></button>
          <span className="mono">{Math.round(zoom * 100)}%</span>
          <button className="icon-button" onClick={() => setZoom((value) => Math.min(3, value + 0.25))} aria-label="Zoom in" disabled={zoom >= 3}><Plus size={17} /></button>
          <a className="icon-button" href={currentPhoto.url} download aria-label="Download photograph"><Download size={16} /></a>
        </div>
        <button className="lightbox-close icon-button" onClick={onClose} aria-label="Close photo">
          <X size={20} />
        </button>
        {item.event.photos.length > 1 && (
          <>
            <button
              className="lightbox-prev icon-button"
              onClick={() => onChange((item.index - 1 + item.event.photos.length) % item.event.photos.length)}
              aria-label="Previous photo"
            >
              <ArrowLeft size={20} />
            </button>
            <button
              className="lightbox-next icon-button"
              onClick={() => onChange((item.index + 1) % item.event.photos.length)}
              aria-label="Next photo"
            >
              <ArrowRight size={20} />
            </button>
          </>
        )}
        <div className="lightbox-caption">
          <span>{item.event.title}</span>
          <span className="mono">{countPhotos(item.index + 1)} / {countPhotos(item.event.photos.length)}</span>
        </div>
        {item.event.photos.length > 1 && (
          <div className="lightbox-filmstrip" aria-label="Choose a photograph">
            {item.event.photos.map((photo, index) => (
              <button
                type="button"
                key={photo.id}
                className={index === item.index ? "is-active" : ""}
                aria-label={`Show photograph ${index + 1}`}
                aria-pressed={index === item.index}
                onClick={() => onChange(index)}
              >
                <Image src={photo.url} alt="" fill sizes="64px" unoptimized />
              </button>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

export default function HomePage() {
  const { events, categories, services, packages, testimonials, settings, status, connectionError } = usePublicStudio();
  const isLight = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getServerThemeSnapshot);
  const [lightbox, setLightbox] = useState<PhotoLightbox | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => b.eventDate.localeCompare(a.eventDate)),
    [events]
  );
  const featuredEvent = useMemo(
    () => sortedEvents.find((event) => event.isFeaturedInHero) ??
      [...sortedEvents].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0],
    [sortedEvents]
  );
  const categoryName = categories.find((category) => category.id === featuredEvent?.categoryId)?.name;

  const closeLightbox = useCallback(() => setLightbox(null), []);
  const updateLightboxIndex = useCallback((index: number) => {
    setLightbox((current) => current ? { ...current, index } : null);
  }, []);
  const openPhoto = useCallback((event: EventRecord, index: number) => {
    setLightbox({ event, index });
  }, []);
  const onToggleTheme = useCallback(() => saveThemePreference(!isLight), [isLight]);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") setSearchOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <main data-theme={isLight ? "light" : "dark"}>
      <SiteHeader
        isLight={isLight}
        onToggleTheme={onToggleTheme}
        settings={settings}
      />
      {connectionError && (
        <div className="connection-notice" role="status">{connectionError}</div>
      )}
      <div className="public-sync-indicator"><LiveSyncStatus status={status} /></div>

      <HeroSection
        key={featuredEvent?.id ?? "studio-hero"}
        featuredEvent={featuredEvent}
        isLive={status === "live"}
        shouldReduceMotion={shouldReduceMotion ?? false}
        settings={settings}
        categoryName={categoryName}
        onOpenPhoto={openPhoto}
      />

      <IntroSection introduction={settings.introduction} />
      <FeaturedEventsSection events={sortedEvents} categories={categories} onOpenPhoto={openPhoto} />
      <TestimonialsSection testimonials={testimonials} />
      <InstagramFilmsSection profileUrl={settings.instagramUrl} events={sortedEvents} />
      <ServicesSection services={services} />
      <PackagesSection packages={packages} />
      <AboutSection introduction={settings.introduction} />
      <ContactSection settings={settings} />
      <SiteFooter settings={settings} />

      <GlobalSearch
        events={sortedEvents}
        categories={categories}
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
      <AnimatePresence>
        {lightbox && (
          <EventLightbox
            item={lightbox}
            onClose={closeLightbox}
            onChange={updateLightboxIndex}
          />
        )}
      </AnimatePresence>
      <a className="back-to-top" href="#home" aria-label="Back to top"><ArrowDown size={15} /></a>
      <span className="sr-only">Updated {format(new Date(), "yyyy")}</span>
    </main>
  );
}
