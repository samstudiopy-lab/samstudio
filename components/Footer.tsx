"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, Instagram, Mail, MapPin, Phone } from "lucide-react";
import type { SyncState } from "@/types/event";

interface FooterProps {
  syncState: SyncState;
  lastSyncedAt: string | null;
  totalEvents: number;
}

export function Footer({ syncState, lastSyncedAt, totalEvents }: FooterProps) {
  const formattedSyncTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      })
    : "--:--";

  return (
    <footer className="border-t border-hairline bg-surface">
      <div className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        {/* Top 12-Column Editorial Footer Grid */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand & Studio Telemetry (5 cols) */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-4">
              <div className="relative h-14 w-44 overflow-hidden rounded-sm">
                <Image
                  src="/logo.jpeg"
                  alt="Sam Studio"
                  fill
                  sizes="176px"
                  className="brand-logo-img object-cover object-center"
                />
              </div>
              <span className="border-l border-hairline pl-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                PUDUCHERRY
              </span>
            </div>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
              An editorial photography studio in White Town, Pondicherry. Every
              celebration, coastal portrait, and cultural gathering is
              calibrated in high-contrast monochrome and true color, synced live
              to our date-driven archive.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em]">
              <span className="inline-flex items-center gap-2 rounded-full border border-hairline bg-canvas px-3 py-1 text-muted">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    syncState === "live"
                      ? "bg-emerald-500"
                      : syncState === "mock"
                      ? "bg-accent"
                      : "bg-amber-400"
                  }`}
                />
                {syncState === "live"
                  ? "FIRESTORE LIVE"
                  : syncState === "mock"
                  ? "PREVIEW ARCHIVE"
                  : "SYNC STANDBY"}
              </span>
              <span className="tabular-nums text-muted">
                {String(totalEvents).padStart(2, "0")} INDEXED EVENTS
              </span>
            </div>
          </div>

          {/* Navigation Column: Sections (2 cols) */}
          <div className="lg:col-span-2">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
              Index
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              <li>
                <a
                  href="#showcase"
                  className="transition-colors hover:text-ink"
                >
                  Hero Showcase
                </a>
              </li>
              <li>
                <a href="#archive" className="transition-colors hover:text-ink">
                  Date Archive
                </a>
              </li>
              <li>
                <a
                  href="#services"
                  className="transition-colors hover:text-ink"
                >
                  Disciplines
                </a>
              </li>
              <li>
                <a
                  href="#testimonials"
                  className="transition-colors hover:text-ink"
                >
                  Testimonials
                </a>
              </li>
              <li>
                <a href="#reels" className="transition-colors hover:text-ink">
                  Instagram Reels
                </a>
              </li>
              <li>
                <a
                  href="#commissions"
                  className="transition-colors hover:text-ink"
                >
                  Commissions
                </a>
              </li>
            </ul>
          </div>

          {/* Navigation Column: Studio Pages (2 cols) */}
          <div className="lg:col-span-2">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
              Studio
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              <li>
                <Link
                  href="/portfolio"
                  className="transition-colors hover:text-ink"
                >
                  Full Portfolio
                </Link>
              </li>
              <li>
                <Link
                  href="/calendar"
                  className="transition-colors hover:text-ink"
                >
                  Calendar View
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-ink">
                  Studio Ethos
                </Link>
              </li>
              <li>
                <Link href="/faq" className="transition-colors hover:text-ink">
                  Archive FAQ
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1 text-ink transition-colors hover:text-accent"
                >
                  Book a Date
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Studio Coordinates & Direct Contact (3 cols) */}
          <div className="lg:col-span-3">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
              Pondicherry Desk
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <span>
                  White Town, Puducherry 605001
                  <br />
                  Tamil Nadu · India (11.9341° N, 79.8306° E)
                </span>
              </li>
              <li>
                <a
                  href="mailto:hello@samstudio.in"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-ink"
                >
                  <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                  hello@samstudio.in
                </a>
              </li>
              <li>
                <a
                  href="tel:+914132228890"
                  className="inline-flex items-center gap-2.5 font-mono text-xs tabular-nums transition-colors hover:text-ink"
                >
                  <Phone className="h-4 w-4 text-accent" aria-hidden="true" />
                  +91 413 222 8890
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/samstudio.official?utm_source=ig_web_button_share_sheet&gwpx=ZDNlZDc0MzIxNw=="
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-ink"
                >
                  <Instagram
                    className="h-4 w-4 text-accent"
                    aria-hidden="true"
                  />
                  @samstudio.official
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Telemetry Rule */}
        <div className="mt-14 flex flex-col justify-between gap-4 border-t border-hairline pt-6 font-mono text-[10px] uppercase tracking-[0.15em] text-muted sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <span>© {new Date().getFullYear()} SAM STUDIO PONDICHERRY</span>
            <span>·</span>
            <span>ALL RIGHTS RESERVED</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 tabular-nums">
            <span>IST · LAST SYNC: {formattedSyncTime}</span>
            <span>·</span>
            <span>PRESS ⌘K TO SEARCH</span>
            <a
              href="#showcase"
              aria-label="Back to top"
              className="inline-flex items-center gap-1.5 rounded border border-hairline bg-canvas px-2.5 py-1 text-ink transition-colors hover:border-accent hover:text-accent"
            >
              TOP
              <ArrowUp className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
