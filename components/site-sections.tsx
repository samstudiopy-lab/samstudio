"use client";

import Image from "next/image";
import {
  ArrowLeft,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Heart,
  Instagram,
  Menu,
  MessageCircle,
  Moon,
  Phone,
  Sun,
  X
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { EventRecord, SiteSettingsRecord } from "@/types/content";
import {
  SHOP_LOCATION_MAP_URL,
  ShopLocationMap
} from "@/components/ShopLocationMap";
import { publicNavigation } from "@/components/public/navigation";

export function SiteHeader({
  isLight,
  onToggleTheme,
  settings
}: {
  isLight: boolean;
  onToggleTheme: () => void;
  settings: SiteSettingsRecord;
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const updateScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  return (
    <header className={`site-header${isScrolled ? " is-scrolled" : " is-transparent"}`}>
      <Link className="brand-lockup" href="/#home" aria-label="Sam Studio home">
        <span className="brand-logo brand-logo-header" style={{ position: "relative" }}>
          <Image src="/samstudioBlack.png" alt="Sam Studio" fill sizes="150px" loading="eager" unoptimized className="object-contain object-left" />
        </span>
      </Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        {publicNavigation.map((item) => (
          <Link href={item.href} key={item.href} onClick={() => setIsMenuOpen(false)}>{item.label}</Link>
        ))}
      </nav>
      <div className="header-actions">
        <button
          className="theme-toggle icon-button"
          aria-label={`Switch to ${isLight ? "dark" : "light"} theme`}
          onClick={onToggleTheme}
        >
          {isLight ? <Moon size={16} /> : <Sun size={16} />}
        </button>
        <a className="header-contact" href={settings.phone ? `tel:${settings.phone.replace(/[^\d+]/g, "")}` : "/contact"}>
          Let’s talk <ArrowUpRight size={14} />
        </a>
        <button
          className="icon-button mobile-menu-toggle"
          aria-label={isMenuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? <X size={17} /> : <Menu size={17} />}
        </button>
      </div>
      {isMenuOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {publicNavigation.map((item) => (
            <Link href={item.href} key={item.href} onClick={() => setIsMenuOpen(false)}>{item.label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}

export function PublicPageHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="site-header is-scrolled public-route-header">
      <Link className="brand-lockup" href="/#home" aria-label="Sam Studio home">
        <span className="brand-logo brand-logo-header" style={{ position: "relative" }}>
          <Image src="/samstudioBlack.png" alt="Sam Studio" fill sizes="150px" loading="eager" unoptimized className="object-contain object-left" />
        </span>
      </Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        {publicNavigation.map((item) => <Link href={item.href} key={item.href}>{item.label}</Link>)}
      </nav>
      <div className="header-actions">
        <button
          className="icon-button mobile-menu-toggle"
          aria-label={isMenuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? <X size={17} /> : <Menu size={17} />}
        </button>
      </div>
      {isMenuOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {publicNavigation.map((item) => (
            <Link href={item.href} key={item.href} onClick={() => setIsMenuOpen(false)}>{item.label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}

export function HeroSection({
  featuredEvent,
  isLive,
  shouldReduceMotion,
  settings,
  categoryName,
  onOpenPhoto
}: {
  featuredEvent?: EventRecord;
  isLive: boolean;
  shouldReduceMotion: boolean;
  settings: SiteSettingsRecord;
  categoryName?: string;
  onOpenPhoto: (event: EventRecord, index: number) => void;
}) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const imageUrls = featuredEvent?.photos.map((photo) => photo.url) ?? [];
  const fallbackImage = settings.defaultHeroImage || "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=85";
  const activeImage = imageUrls[slideIndex] ?? featuredEvent?.coverPhoto ?? fallbackImage;
  const headlineLines = settings.heroHeadline.split("\n");

  useEffect(() => {
    if (imageUrls.length < 2 || isPaused) return;
    const timer = window.setInterval(() => {
      setSlideIndex((current) => (current + 1) % imageUrls.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [featuredEvent?.id, imageUrls.length, isPaused]);

  function changeSlide(direction: -1 | 1) {
    if (imageUrls.length < 2) return;
    setSlideIndex((current) => (current + direction + imageUrls.length) % imageUrls.length);
  }

  return (
    <section id="home" className="hero">
      <div
        className="hero-image-wrap"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={(event) => setTouchStartX(event.touches[0]?.clientX ?? null)}
        onTouchEnd={(event) => {
          if (touchStartX === null) return;
          const movement = event.changedTouches[0]?.clientX;
          if (movement !== undefined && Math.abs(movement - touchStartX) > 45) {
            changeSlide(movement < touchStartX ? 1 : -1);
          }
          setTouchStartX(null);
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            className="hero-carousel-layer"
            key={`${featuredEvent?.id ?? "studio"}-${activeImage}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.8 }}
          >
            <Image
              src={activeImage}
              alt={featuredEvent?.title ?? "Sam Studio photography"}
              fill
              loading="eager"
              sizes="100vw"
              className={`hero-image${shouldReduceMotion ? "" : " hero-image-animated"}`}
              unoptimized
            />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="hero-shade" />
      <div className="hero-topline">
        <span className="eyebrow"><span className="status-dot" /> STORIES, JUST AS THEY HAPPEN</span>
        <span className="hero-index mono">EST. 2016 <span>—</span> 11°56&apos;N 79°50&apos;E</span>
      </div>
      <div className="hero-copy">
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <p className="hero-overline">{categoryName ?? "A PHOTOGRAPHY JOURNAL"} · PUDUCHERRY</p>
          <h1>
            {headlineLines.map((line, index) => (
              <span className={index === 0 ? "hero-headline-first" : ""} key={`${line}-${index}`}>
                {line}{index < headlineLines.length - 1 && <br />}
              </span>
            ))}
          </h1>
          <p className="hero-description">
            Not just how it looked. How it <em>felt.</em>
            <br className="desktop-only" /> A little piece of your story, kept forever.
          </p>
          <Link href="/portfolio#events" className="hero-link">
            Step inside <ArrowDown size={16} strokeWidth={1.5} />
          </Link>
        </motion.div>
      </div>
      <aside className="hero-event-card">
        <div className="event-card-heading">
          <span className="status-dot" />
          <span className="mono">{isLive ? "LIVE FROM THE ARCHIVE" : "A STORY FROM OUR ARCHIVE"}</span>
        </div>
        <div className="event-card-content">
          <div>
            <span className="event-card-date mono">
              {featuredEvent ? format(parseISO(featuredEvent.eventDate), "dd MMM yyyy").toUpperCase() : "FRESHLY CAPTURED"}
            </span>
            <p>{featuredEvent?.title ?? "Your next story starts here"}</p>
          </div>
          <Link
            href="/portfolio#events"
            className="event-card-arrow icon-button"
            aria-label="Explore the archive"
          >
            <ArrowUpRight size={19} />
          </Link>
        </div>
      </aside>
      {imageUrls.length > 1 && (
        <div
          className="hero-carousel-controls"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <button type="button" className="icon-button" aria-label="Previous hero photograph" onClick={() => changeSlide(-1)}>
            <ArrowLeft size={15} />
          </button>
          <span className="hero-carousel-count mono">{String(slideIndex + 1).padStart(2, "0")} / {String(imageUrls.length).padStart(2, "0")}</span>
          <div className="hero-carousel-thumbnails" aria-label="Choose a hero photograph">
            {imageUrls.map((image, index) => (
              <button
                type="button"
                key={`${featuredEvent?.id}-${image}`}
                className={`hero-thumbnail${slideIndex === index ? " is-active" : ""}`}
                aria-label={`Show photograph ${index + 1}`}
                aria-pressed={slideIndex === index}
                onClick={() => setSlideIndex(index)}
                onDoubleClick={() => featuredEvent && onOpenPhoto(featuredEvent, index)}
              >
                <Image src={image} alt="" fill sizes="38px" unoptimized />
              </button>
            ))}
          </div>
          {featuredEvent && (
            <button type="button" className="hero-view-photo" onClick={() => onOpenPhoto(featuredEvent, slideIndex)}>
              View photograph
            </button>
          )}
          <button type="button" className="icon-button" aria-label="Next hero photograph" onClick={() => changeSlide(1)}>
            <ArrowRight size={15} />
          </button>
        </div>
      )}
      <div className="hero-side-note mono">A FAMILY WITH A CAMERA & A SOFT SPOT FOR STORIES</div>
      <a href="#stories" className="hero-scroll mono"><span /> SCROLL TO FEEL SOMETHING</a>
    </section>
  );
}

export function IntroSection({ introduction }: { introduction: string }) {
  return (
    <section id="stories" className="intro-section section-wrap">
      <p className="section-kicker mono"><span>01</span> / THE WAY WE SEE IT</p>
      <div className="intro-content">
        <h2>Some days deserve<br />to <em>stay with you.</em></h2>
        <div className="intro-aside">
          <p>{introduction}</p>
          <Link href="/portfolio#events" className="text-link">Find your moment <ArrowRight size={15} /></Link>
        </div>
      </div>
      <div className="intro-rule"><span>PEOPLE, PLACE & THE IN-BETWEEN</span><span className="mono">PUDUCHERRY · INDIA</span></div>
    </section>
  );
}

export function AboutSection({ introduction }: { introduction: string }) {
  return (
    <section id="about" className="about-section section-wrap">
      <div className="about-topline">
        <p className="section-kicker mono"><span>03</span> / A NOTE FROM US</p>
        <Heart size={16} strokeWidth={1.2} />
      </div>
      <div className="about-content">
        <h2>We make room<br />for the <em>real stuff.</em></h2>
        <div className="about-copy">
          <p>{introduction}</p>
          <p>We stay a little longer, looking for the quiet seconds and the people you want to remember.</p>
          <Link className="text-link" href="/contact">Tell us your story <ArrowRight size={15} /></Link>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter({ settings }: { settings: SiteSettingsRecord }) {
  const phoneDigits = settings.phone.replace(/\D/g, "");
  const whatsappDigits = settings.whatsapp.replace(/\D/g, "");

  return (
    <footer className="site-footer">
      <div className="footer-studio-info">
        <Link className="footer-brand" href="/#home" aria-label="Sam Studio home">
          <span className="brand-logo brand-logo-footer" style={{ position: "relative" }}>
            <Image src="/samstudioBlack.png" alt="" fill sizes="190px" unoptimized className="object-contain object-left" />
          </span>
          <span className="footer-brand-subtitle">PHOTOGRAPHY</span>
        </Link>
        {(settings.phone || (settings.whatsapp && whatsappDigits !== phoneDigits)) && (
          <div className="footer-contact-list">
            {settings.phone && (
              <a className="footer-contact-link" href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}>
                <Phone size={20} strokeWidth={1.7} /> {settings.phone}
              </a>
            )}
            {settings.whatsapp && whatsappDigits !== phoneDigits && (
              <a className="footer-contact-link" href={`https://wa.me/${whatsappDigits}`} target="_blank" rel="noreferrer">
                <MessageCircle size={20} strokeWidth={1.7} /> {settings.whatsapp}
              </a>
            )}
          </div>
        )}
        <address className="footer-address">{settings.address || "Puducherry, India"}</address>
        {settings.email && <a className="footer-email" href={`mailto:${settings.email}`}>{settings.email}</a>}
        <div className="mt-4">
          <a
            href={SHOP_LOCATION_MAP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-charcoal underline decoration-gold underline-offset-4"
          >
            Shop location: XQ3Q+9P Puducherry
          </a>
          <ShopLocationMap className="mt-3 h-36 w-full border-0" />
        </div>
      </div>
      <nav className="footer-column" aria-label="Footer menu">
        <h2>Menu</h2>
        <Link href="/portfolio">Portfolio</Link>
        <Link href="/#instagram">Instagram</Link>
        <Link href="/about">About Us</Link>
        <Link href="/contact">Contact Form</Link>
      </nav>
      <div className="footer-column">
        <h2>Socials</h2>
        <div className="footer-social-links">
          {settings.instagramUrl && (
            <a href={settings.instagramUrl} target="_blank" rel="noreferrer">
              <Instagram size={15} strokeWidth={1.6} /> Instagram
            </a>
          )}
        </div>
      </div>
      <div className="footer-bottom">
        <span className="footer-copyright mono">© SAM STUDIO {format(new Date(), "yyyy")}</span>
        <span className="mono">PUDUCHERRY, INDIA</span>
      </div>
    </footer>
  );
}
