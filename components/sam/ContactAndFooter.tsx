"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { Instagram, Mail, MapPin, MessageCircle, Phone, Youtube } from "lucide-react";
import type { PackageRecord, SiteSettingsRecord } from "@/types/content";
import { SHOP_LOCATION_MAP_URL, ShopLocationMap } from "@/components/ShopLocationMap";
import { getWhatsAppHref } from "./studio-defaults";

interface ContactSectionProps {
  settings: SiteSettingsRecord;
  packages: PackageRecord[];
  selectedPackage: string;
}

const EVENT_TYPES = [
  "Wedding",
  "Pre-Wedding",
  "Engagement",
  "Reception",
  "Baby & Maternity",
  "Birthday & Special Event",
  "Outdoor / Studio Portrait"
];

export function ContactSection({
  settings,
  packages,
  selectedPackage
}: ContactSectionProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [eventType, setEventType] = useState("Wedding");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [interestedPackage, setInterestedPackage] = useState(selectedPackage || "");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setFeedback("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          eventType,
          eventDate,
          eventLocation,
          interestedPackage,
          message,
          website
        })
      });
      const result: unknown = await response.json().catch(() => null);
      const serverError =
        typeof result === "object" &&
        result !== null &&
        "error" in result &&
        typeof result.error === "string"
          ? result.error
          : null;
      const succeeded =
        typeof result === "object" &&
        result !== null &&
        "ok" in result &&
        result.ok === true;
      if (!response.ok || !succeeded) {
        throw new Error(
          serverError ?? "The enquiry service is temporarily unavailable. Please try again later."
        );
      }
      setStatus("sent");
      setFeedback("Thank you. Your enquiry has been received by SAM STUDIO — our team will reach out shortly.");
      setName("");
      setPhone("");
      setEmail("");
      setEventDate("");
      setEventLocation("");
      setMessage("");
    } catch (error) {
      setStatus("error");
      setFeedback(error instanceof Error ? error.message : "Could not send enquiry.");
    }
  }

  const whatsappHref = getWhatsAppHref(
    settings.whatsapp,
    "Hello SAM STUDIO, we would love to enquire about wedding photography & cinematography."
  );

  return (
    <section
      id="contact"
      className="border-t border-charcoal/10 bg-ivory py-24 text-charcoal sm:py-32"
    >
      <div className="editorial-container">
        <div className="grid gap-14 lg:grid-cols-12">
          {/* Left column: Headline & Direct Channels */}
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-dark">
              Contact &amp; Booking
            </p>
            <h2 className="mt-4 font-serif text-4xl font-normal uppercase leading-[0.98] tracking-editorial sm:text-6xl">
              LET&apos;S CREATE SOMETHING{" "}
              <em className="italic text-gold-dark">TIMELESS.</em>
            </h2>
            <p className="mt-6 text-sm leading-relaxed text-soft-grey sm:text-base">
              Share your celebration dates, venue, and vision. We respond to every enquiry personally within 24 hours.
            </p>

            <div className="mt-10 space-y-5 border-t border-charcoal/15 pt-8 text-sm">
              {settings.whatsapp && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-charcoal transition-colors hover:text-gold-dark"
                >
                  <MessageCircle size={17} className="text-gold-dark" />
                  <span>WhatsApp: {settings.whatsapp}</span>
                </a>
              )}

              {settings.phone && (
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  className="flex items-center gap-3 text-charcoal transition-colors hover:text-gold-dark"
                >
                  <Phone size={17} className="text-gold-dark" />
                  <span>{settings.phone}</span>
                </a>
              )}

              {settings.email && (
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-3 text-charcoal transition-colors hover:text-gold-dark"
                >
                  <Mail size={17} className="text-gold-dark" />
                  <span>{settings.email}</span>
                </a>
              )}

              {settings.address && (
                <div className="flex items-start gap-3 text-soft-grey">
                  <MapPin size={17} className="mt-0.5 shrink-0 text-gold-dark" />
                  <span>{settings.address}</span>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-4">
                <a
                  href={settings.instagramUrl || "https://www.instagram.com/samstudio.official/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-charcoal/25 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal hover:border-gold hover:bg-gold"
                >
                  <Instagram size={14} /> Instagram
                </a>
                {settings.youtubeUrl && (
                  <a
                    href={settings.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-charcoal/25 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal hover:border-gold hover:bg-gold"
                  >
                    <Youtube size={14} /> YouTube
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right column: 8-Field Booking Form */}
          <form
            onSubmit={handleSubmit}
            className="border border-charcoal/15 bg-white p-7 shadow-sm sm:p-10 lg:col-span-7"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-soft-grey">
                  Name *
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="border border-charcoal/20 bg-ivory/40 px-4 py-3 text-sm text-charcoal focus:border-gold focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-soft-grey">
                  Phone Number *
                </span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 ..."
                  className="border border-charcoal/20 bg-ivory/40 px-4 py-3 text-sm text-charcoal focus:border-gold focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-soft-grey">
                  Email *
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="border border-charcoal/20 bg-ivory/40 px-4 py-3 text-sm text-charcoal focus:border-gold focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-soft-grey">
                  Event Type
                </span>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="border border-charcoal/20 bg-ivory/40 px-4 py-3 text-sm text-charcoal focus:border-gold focus:outline-none"
                >
                  {EVENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-soft-grey">
                  Event Date
                </span>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="border border-charcoal/20 bg-ivory/40 px-4 py-3 text-sm text-charcoal focus:border-gold focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-soft-grey">
                  Event Location
                </span>
                <input
                  type="text"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  placeholder="City / Venue"
                  className="border border-charcoal/20 bg-ivory/40 px-4 py-3 text-sm text-charcoal focus:border-gold focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-soft-grey">
                  Interested Package
                </span>
                <select
                  value={interestedPackage}
                  onChange={(e) => setInterestedPackage(e.target.value)}
                  className="border border-charcoal/20 bg-ivory/40 px-4 py-3 text-sm text-charcoal focus:border-gold focus:outline-none"
                >
                  <option value="">Select a package (optional)</option>
                  {packages.map((pkg) => (
                    <option key={pkg.id} value={pkg.title}>
                      {pkg.title}
                    </option>
                  ))}
                  <option value="Custom Bespoke Collection">Custom Bespoke Collection</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-soft-grey">
                  Additional Message *
                </span>
                <textarea
                  rows={4}
                  required
                  minLength={10}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your celebration, rituals, and what matters most to you..."
                  className="border border-charcoal/20 bg-ivory/40 px-4 py-3 text-sm text-charcoal focus:border-gold focus:outline-none"
                />
              </label>

              {/* Honeypot */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />
            </div>

            {feedback && (
              <p
                role="status"
                className={`mt-5 border px-4 py-3 text-xs ${
                  status === "error"
                    ? "border-red-300 bg-red-50 text-red-700"
                    : "border-gold/50 bg-ivory text-charcoal"
                }`}
              >
                {feedback}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
              <button
                type="submit"
                disabled={status === "sending"}
                className="bg-charcoal px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-gold hover:text-charcoal disabled:opacity-60"
              >
                {status === "sending" ? "Submitting..." : "Submit Enquiry"}
              </button>

              {settings.whatsapp && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-gold-dark hover:text-charcoal"
                >
                  <MessageCircle size={14} /> Or chat directly on WhatsApp
                </a>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export function LuxuryFooter({ settings }: { settings: SiteSettingsRecord }) {
  return (
    <footer className="bg-charcoal pb-10 pt-20 text-ivory">
      <div className="editorial-container">
        <div className="border-b border-ivory/15 pb-14">
          <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-gold">
            SAM STUDIO
          </p>
          <h2 className="mt-4 max-w-4xl font-serif text-4xl font-light uppercase leading-[0.98] tracking-editorial text-ivory sm:text-6xl">
            CAPTURE THE MOMENT.{" "}
            <span className="italic text-gold">RELIVE IT FOREVER.</span>
          </h2>
        </div>

        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link href="/" aria-label="SAM Studio home" className="relative block h-14 w-44 overflow-hidden bg-charcoal">
              <Image
                src="/logo.png"
                alt="SAM Studio"
                fill
                sizes="176px"
                className="object-cover"
              />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/65">
              {settings.introduction ||
                "Luxury wedding photography and cinematography house preserving timeless love stories and heirloom cinema."}
            </p>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              <li><Link href="/portfolio" className="hover:text-gold">Portfolio</Link></li>
              <li><Link href="/packages" className="hover:text-gold">Packages</Link></li>
              <li><Link href="/gallery" className="hover:text-gold">Gallery</Link></li>
              <li><Link href="/#instagram" className="hover:text-gold">Instagram</Link></li>
              <li><Link href="/about" className="hover:text-gold">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-gold">Contact Form</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
              Connect
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              {settings.phone && <li>{settings.phone}</li>}
              {settings.email && <li>{settings.email}</li>}
              {settings.address && <li className="text-ivory/60">{settings.address}</li>}
              <li>
                <a
                  href={SHOP_LOCATION_MAP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ivory/75 transition-colors hover:text-gold"
                >
                  Shop location: XQ3Q+9P Puducherry
                </a>
                <ShopLocationMap className="mt-3 h-36 w-full rounded-sm border border-ivory/15" />
              </li>
              <li className="flex gap-4 pt-2">
                <a
                  href={settings.instagramUrl || "https://www.instagram.com/samstudio.official/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="text-ivory/75 hover:text-gold"
                >
                  <Instagram size={18} />
                </a>
                {settings.youtubeUrl && (
                  <a
                    href={settings.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="text-ivory/75 hover:text-gold"
                  >
                    <Youtube size={18} />
                  </a>
                )}
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ivory/15 pt-8 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
          <p>&copy; {new Date().getFullYear()} SAM STUDIO. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/admin/login" className="hover:text-gold">
              Studio Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
