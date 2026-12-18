"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Aperture, ArrowRight, ArrowUpRight, Camera, Instagram, Search, Star, X } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type {
  CategoryRecord,
  EventRecord,
  PackageRecord,
  ServiceRecord,
  SiteSettingsRecord,
  TestimonialRecord
} from "@/types/content";

export function LiveSyncStatus({ status }: { status: "syncing" | "live" | "offline" | "error" }) {
  const labels = {
    syncing: "SYNCING",
    live: "LIVE",
    offline: "OFFLINE",
    error: "ERROR"
  } as const;
  return (
    <span className={`live-sync-status is-${status}`} role="status" aria-live="polite">
      <span className="live-sync-dot" />
      {labels[status]} · FIRESTORE
    </span>
  );
}

export function eventUrl(event: EventRecord): string {
  const slug = event.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `/events/${slug || "event"}--${event.id}`;
}

export function FeaturedEventsSection({
  events,
  categories,
  onOpenPhoto
}: {
  events: EventRecord[];
  categories: CategoryRecord[];
  onOpenPhoto: (event: EventRecord, index: number) => void;
}) {
  const categoryName = new Map(categories.map((category) => [category.id, category.name]));
  const featured = events.slice(0, 4);
  return (
    <section id="portfolio" className="featured-events-section section-wrap">
      <div className="editorial-section-heading">
        <div>
          <p className="section-kicker mono"><span>02</span> / RECENTLY REMEMBERED</p>
          <h2>Stories, still<br /><em>unfolding.</em></h2>
        </div>
        <p>Every celebration is its own little universe.<br />Here are a few we’ve been lucky to keep.</p>
      </div>
      {featured.length > 0 ? (
        <div className="featured-events-grid">
          {featured.map((event, index) => (
            <article key={event.id} className={`featured-event-card featured-event-card-${index + 1}`}>
              <button
                type="button"
                className="featured-event-image"
                onClick={() => onOpenPhoto(event, 0)}
                aria-label={`View photographs from ${event.title}`}
              >
                {event.coverPhoto && <Image src={event.coverPhoto} alt={event.title} fill sizes="(max-width: 700px) 100vw, 55vw" unoptimized />}
                <span className="featured-event-image-action"><ArrowUpRight size={17} /></span>
              </button>
              <div className="featured-event-caption">
                <div>
                  <p className="mono">{categoryName.get(event.categoryId) ?? "A DAY TO REMEMBER"}</p>
                  <h3>{event.title}</h3>
                  <span>{format(parseISO(event.eventDate), "dd MMMM yyyy")}{event.location ? ` · ${event.location}` : ""}</span>
                </div>
                <Link href={eventUrl(event)} aria-label={`Open ${event.title} gallery`}><ArrowUpRight size={19} /></Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="public-empty-note">New stories will find their place here soon.</p>
      )}
      <div className="portfolio-section-cta">
        <Link className="text-link" href="/portfolio">
          Explore the full portfolio <ArrowRight size={15} />
        </Link>
      </div>
    </section>
  );
}

export function PortfolioCategories({
  categories,
  events,
  selectedCategoryId,
  onSelect
}: {
  categories: CategoryRecord[];
  events: EventRecord[];
  selectedCategoryId: string;
  onSelect: (categoryId: string) => void;
}) {
  return (
    <section className="portfolio-categories-section section-wrap" aria-label="Photography categories">
      <div className="category-heading">
        <p className="section-kicker mono"><span>03</span> / PHOTOGRAPHED WITH INTENTION</p>
        <p>From the first look to the last dance.</p>
      </div>
      <div className="portfolio-category-list">
        <button
          type="button"
          className={`portfolio-category-item${selectedCategoryId === "" ? " is-selected" : ""}`}
          onClick={() => onSelect("")}
          aria-pressed={selectedCategoryId === ""}
        >
          <span>All stories</span>
          <span className="mono">{String(events.length).padStart(2, "0")} STORIES</span>
          <ArrowUpRight size={17} />
        </button>
        {categories.map((category) => {
          const count = events.filter((event) => event.categoryId === category.id).length;
          return (
            <button
              type="button"
              key={category.id}
              className={`portfolio-category-item${selectedCategoryId === category.id ? " is-selected" : ""}`}
              onClick={() => onSelect(category.id)}
              aria-pressed={selectedCategoryId === category.id}
            >
              <span>{category.name}</span>
              <span className="mono">{String(count).padStart(2, "0")} STORIES</span>
              <ArrowUpRight size={17} />
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function TestimonialsSection({ testimonials }: { testimonials: TestimonialRecord[] }) {
  return (
    <section id="testimonials" className="testimonials-section section-wrap">
      <div className="editorial-section-heading">
        <div>
          <p className="section-kicker mono"><span>03</span> / KIND WORDS</p>
          <h2>Stories told<br /><em>by you.</em></h2>
        </div>
        <p>Notes from the people<br />who trusted us with their day.</p>
      </div>
      {testimonials.length > 0 ? (
        <div className="testimonials-grid">
          {testimonials.map((testimonial) => (
            <article className="testimonial-card" key={testimonial.id}>
              <div className="testimonial-rating" aria-label={`${testimonial.rating} out of 5 stars`}>
                {Array.from({ length: testimonial.rating }, (_, index) => (
                  <Star key={index} size={14} fill="currentColor" strokeWidth={1.2} />
                ))}
              </div>
              <blockquote>“{testimonial.quote}”</blockquote>
              <div className="testimonial-attribution">
                <strong>{testimonial.clientName}</strong>
                {testimonial.eventType && <span>{testimonial.eventType}</span>}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="public-empty-note">Client reviews will appear here once the studio adds and publishes genuine feedback.</p>
      )}
    </section>
  );
}

export function InstagramFilmsSection({ profileUrl, events }: { profileUrl: string; events: EventRecord[] }) {
  const cameraCursorRef = useRef<HTMLSpanElement>(null);
  const allPhotos = events.flatMap((event) => (
    event.photos.length > 0
      ? event.photos.map((photo) => ({ event, image: photo.url, alt: photo.alt || event.title, imageKey: photo.id }))
      : event.coverPhoto ? [{ event, image: event.coverPhoto, alt: event.title, imageKey: "cover" }] : []
  ));
  const seenPhotoUrls = new Set<string>();
  const photoCards = allPhotos
    .filter((photo) => {
      if (seenPhotoUrls.has(photo.image)) return false;
      seenPhotoUrls.add(photo.image);
      return true;
    })
    .slice(0, 3);

  return (
    <section id="films" className="instagram-films-section section-wrap">
      <div className="instagram-gallery-copy">
        <p className="section-kicker mono"><span>SAM STUDIO</span> / RECENT CAPTURES</p>
        <h2>Explore our latest<br /><em>captures on Instagram.</em></h2>
        <p>Photographs that keep the feeling of a beautiful day close.</p>
        <a className="instagram-films-link" href={profileUrl} target="_blank" rel="noreferrer">
          <Instagram size={15} /> View on Instagram <ArrowUpRight size={14} />
        </a>
      </div>
      {photoCards.length > 0 ? (
        <div
          className="instagram-card-stage"
          role="group"
          aria-label="Recent Sam Studio photographs"
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse" || !cameraCursorRef.current) return;
            const bounds = event.currentTarget.getBoundingClientRect();
            cameraCursorRef.current.style.left = `${event.clientX - bounds.left}px`;
            cameraCursorRef.current.style.top = `${event.clientY - bounds.top}px`;
          }}
        >
          {photoCards.map(({ event, image, alt, imageKey }, index) => (
            <Link
              href={eventUrl(event)}
              className={`instagram-photo-card instagram-photo-card-${index + 1}`}
              key={`${event.id}-${imageKey}`}
              aria-label={`View ${event.title} gallery`}
            >
              <Image src={image} alt={alt} fill sizes="(max-width: 600px) 44vw, 280px" unoptimized />
              <span className="instagram-photo-card-caption">
                <span>{event.title}</span>
                <ArrowUpRight size={17} />
              </span>
            </Link>
          ))}
          <span className="instagram-camera-cursor" ref={cameraCursorRef} aria-hidden="true">
            <Camera size={17} strokeWidth={1.6} />
            <span>VIEW</span>
          </span>
        </div>
      ) : (
        <p className="public-empty-note instagram-gallery-empty">New photographs will appear here soon.</p>
      )}
    </section>
  );
}

export function ServicesSection({ services }: { services: ServiceRecord[] }) {
  if (services.length === 0) return null;
  return (
    <section id="services" className="services-section section-wrap">
      <div className="editorial-section-heading">
        <div>
          <p className="section-kicker mono"><span>04</span> / WHAT WE DO</p>
          <h2>Made for the<br /><em>way it felt.</em></h2>
        </div>
        <p>Photographs with a point of view.<br />Films that bring the feeling back.</p>
      </div>
      <div className="services-grid">
        {services.map((service, index) => (
          <article className={`service-card service-card-${index + 1}`} key={service.id}>
            {service.coverImage && (
              <div className="service-image">
                <Image src={service.coverImage} alt="" fill sizes="(max-width: 700px) 100vw, 40vw" unoptimized />
              </div>
            )}
            <span className="mono">{String(index + 1).padStart(2, "0")}</span>
            <h3>{service.title}</h3>
            <p>{service.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function PackagesSection({ packages }: { packages: PackageRecord[] }) {
  if (packages.length === 0) return null;
  return (
    <section id="packages" className="packages-section section-wrap">
      <div className="packages-intro">
        <p className="section-kicker mono"><span>05</span> / THOUGHTFULLY PUT TOGETHER</p>
        <h2>A little room<br />for <em>everything.</em></h2>
        <p>Every celebration has different needs. We’ll find the right shape for yours.</p>
        <a className="text-link" href="#contact">Ask us about a package <ArrowRight size={15} /></a>
      </div>
      <div className="packages-list">
        {packages.map((item, index) => (
          <article className="package-item" key={item.id}>
            <span className="mono">{String(index + 1).padStart(2, "0")}</span>
            <div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              {item.includedServices.length > 0 && (
                <ul>{item.includedServices.map((service) => <li key={service}>{service}</li>)}</ul>
              )}
            </div>
            {item.price && <strong>{item.price}</strong>}
          </article>
        ))}
      </div>
    </section>
  );
}

export function ContactSection({
  settings,
  showCaptureAnimation = false
}: {
  settings: SiteSettingsRecord;
  showCaptureAnimation?: boolean;
}) {
  const phone = settings.phone.replace(/[^\d+]/g, "");
  const whatsapp = settings.whatsapp.replace(/\D/g, "");
  return (
    <section id="contact" className="contact-section section-wrap">
      <div className="contact-copy">
        <p className="section-kicker mono"><span>06</span> / TELL US WHAT YOU’RE DREAMING OF</p>
        <h2>Let’s make room<br />for <em>your story.</em></h2>
        <p>Share a little about the day you have in mind. We’ll get back to you and make a plan together.</p>
      </div>
      <div className="contact-details">
        <ContactInquiryForm showCaptureAnimation={showCaptureAnimation} />
        {settings.email && <a href={`mailto:${settings.email}`}>{settings.email}<ArrowUpRight size={15} /></a>}
        {settings.phone && <a href={`tel:${phone}`}>{settings.phone}<ArrowUpRight size={15} /></a>}
        {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">WhatsApp us<ArrowUpRight size={15} /></a>}
        {settings.instagramUrl && <a href={settings.instagramUrl} target="_blank" rel="noreferrer">Instagram<ArrowUpRight size={15} /></a>}
        {settings.address && <p>{settings.address}</p>}
        {settings.googleMapsUrl && <a href={settings.googleMapsUrl} target="_blank" rel="noreferrer">Find the studio<ArrowUpRight size={15} /></a>}
      </div>
    </section>
  );
}

function ContactInquiryForm({ showCaptureAnimation }: { showCaptureAnimation: boolean }) {
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isCaptureAnimating, setIsCaptureAnimating] = useState(false);

  useEffect(() => {
    if (!isCaptureAnimating) return;
    const timeout = window.setTimeout(() => setIsCaptureAnimating(false), 950);
    return () => window.clearTimeout(timeout);
  }, [isCaptureAnimating]);

  async function submitInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsSending(true);
    const form = event.currentTarget;
    const formData = new FormData(form);
    const input = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      eventDate: String(formData.get("eventDate") ?? ""),
      message: String(formData.get("message") ?? ""),
      website: String(formData.get("website") ?? "")
    };
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input)
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not send your enquiry.");
      form.reset();
      setMessage("Thank you. Your note is safely on its way to the studio.");
      if (showCaptureAnimation) setIsCaptureAnimating(true);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not send your enquiry.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form className="contact-inquiry-form" onSubmit={(event) => void submitInquiry(event)}>
      <label>Your name<input name="name" autoComplete="name" required minLength={2} maxLength={120} /></label>
      <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>Phone number<input name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
      <label>Event date<input name="eventDate" type="date" /></label>
      <label className="contact-honeypot" aria-hidden="true">
        Website<input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <label>Your note<textarea name="message" rows={4} required minLength={10} maxLength={4000} /></label>
      <button className="text-link" type="submit" disabled={isSending}>
        {isSending ? "Sending…" : "Send your enquiry"} <ArrowRight size={15} />
      </button>
      {message && <p className="contact-form-message" role="status">{message}</p>}
      {showCaptureAnimation && isCaptureAnimating && (
        <div className="contact-capture-overlay" aria-hidden="true">
          <span className="contact-capture-shutter"><Aperture size={54} strokeWidth={1} /></span>
          <span className="contact-capture-caption mono">ENQUIRY CAPTURED</span>
        </div>
      )}
    </form>
  );
}

interface SearchResult {
  event: EventRecord;
  label: string;
}

export function GlobalSearch({
  events,
  categories,
  open,
  onClose
}: {
  events: EventRecord[];
  categories: CategoryRecord[];
  open: boolean;
  onClose: () => void;
}) {
  const [term, setTerm] = useState("");
  const results = useMemo<SearchResult[]>(() => {
    const searchTerm = term.trim().toLowerCase();
    if (!searchTerm) return [];
    return events
      .filter((event) => {
        const category = categories.find((item) => item.id === event.categoryId)?.name ?? "";
        return `${event.title} ${event.eventDate} ${event.location} ${category}`
          .toLowerCase()
          .includes(searchTerm);
      })
      .slice(0, 8)
      .map((event) => ({
        event,
        label: `${format(parseISO(event.eventDate), "dd MMM yyyy")} · ${event.location || "Sam Studio"}`
      }));
  }, [categories, events, term]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="search-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
          role="dialog"
          aria-modal="true"
          aria-label="Search the event archive"
        >
          <motion.div className="search-dialog" initial={{ y: -16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }}>
            <div className="search-input-wrap">
              <Search size={18} />
              <input autoFocus value={term} onChange={(event) => setTerm(event.target.value)} placeholder="Search a name, place or date…" />
              <button onClick={onClose} aria-label="Close search"><X size={18} /></button>
            </div>
            {term && results.length === 0 ? (
              <p className="search-empty">No published stories matched that search.</p>
            ) : (
              <div className="search-results">
                {results.map(({ event, label }) => (
                  <Link href={eventUrl(event)} onClick={onClose} key={event.id}>
                    <span><strong>{event.title}</strong><small>{label}</small></span><ArrowUpRight size={16} />
                  </Link>
                ))}
              </div>
            )}
            <p className="search-hint mono">ESC TO CLOSE · SEARCH TITLE, DATE, LOCATION OR CATEGORY</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
