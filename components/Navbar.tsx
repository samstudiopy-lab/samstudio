"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, Moon, Search, Sun, X } from "lucide-react";
import type { SyncState, ThemeMode } from "@/types/event";

interface NavbarProps {
  syncState: SyncState;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenContact: () => void;
  totalEvents: number;
}

const SYNC_STATUS_META: Record<
  SyncState,
  { label: string; dotClass: string; pulse: boolean }
> = {
  live: {
    label: "LIVE SYNC",
    dotClass: "bg-emerald-500",
    pulse: true
  },
  connecting: {
    label: "CONNECTING",
    dotClass: "bg-amber-400",
    pulse: true
  },
  mock: {
    label: "SAMPLE PREVIEW",
    dotClass: "bg-accent",
    pulse: false
  },
  error: {
    label: "SYNC PAUSED",
    dotClass: "bg-rose-500",
    pulse: false
  }
};

export function Navbar({
  syncState,
  theme,
  onToggleTheme,
  onOpenSearch
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const status = SYNC_STATUS_META[syncState];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-hairline bg-canvas/85 backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto flex h-[70px] max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Official Logo Lockup */}
        <a
          href="#showcase"
          aria-label="Sam Studio Pondicherry Home"
          className="group flex items-center gap-3.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-canvas"
        >
          <span className="relative h-11 w-32 overflow-hidden rounded-sm sm:h-12 sm:w-36">
            <Image
              src="/logo.jpeg"
              alt="Sam Studio"
              fill
              priority
              sizes="(max-width: 640px) 128px, 144px"
              className="brand-logo-img object-cover object-center"
            />
          </span>
          <span className="hidden border-l border-hairline pl-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted sm:inline">
            PONDICHERRY
          </span>
        </a>

        {/* Primary Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 lg:flex"
        >
          <Link
            href="/portfolio"
            className="text-xs font-medium uppercase tracking-[0.16em] text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-canvas"
          >
            Portfolio
          </Link>
          <Link
            href="/gallery"
            className="text-xs font-medium uppercase tracking-[0.16em] text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-canvas"
          >
            Gallery
          </Link>
          <Link
            href="/frame-guide"
            className="text-xs font-medium uppercase tracking-[0.16em] text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-canvas"
          >
            Frame Guide
          </Link>
          <Link
            href="/about"
            className="text-xs font-medium uppercase tracking-[0.16em] text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-canvas"
          >
            About Us
          </Link>
          <Link
            href="/contact"
            className="text-xs font-medium uppercase tracking-[0.16em] text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-canvas"
          >
            Contact Form
          </Link>
        </nav>

        {/* Actions: Live Sync Pill, Cmd+K Search, Theme Toggle, Mobile Menu */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
          >
            <span className="relative flex h-2 w-2">
              {status.pulse && (
                <span
                  className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${status.dotClass}`}
                />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${status.dotClass}`}
              />
            </span>
            <span className="hidden sm:inline">{status.label}</span>
          </div>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search events and dates (Command or Control K)"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-hairline bg-surface px-2.5 text-xs text-muted transition-colors hover:border-accent/60 hover:bg-surface-hover hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-muted xl:inline">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-hairline bg-surface text-muted transition-colors hover:border-accent/60 hover:bg-surface-hover hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-hairline bg-surface text-muted transition-colors hover:border-accent/60 hover:text-ink lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-hairline bg-surface px-4 py-4 lg:hidden"
        >
          <ul className="space-y-1">
            <li>
              <Link
                href="/portfolio"
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-muted transition-colors hover:bg-surface-hover hover:text-ink"
              >
                Portfolio
              </Link>
            </li>
            <li>
              <Link
                href="/gallery"
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-muted transition-colors hover:bg-surface-hover hover:text-ink"
              >
                Gallery
              </Link>
            </li>
            <li>
              <Link
                href="/frame-guide"
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-muted transition-colors hover:bg-surface-hover hover:text-ink"
              >
                Frame Guide
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-muted transition-colors hover:bg-surface-hover hover:text-ink"
              >
                About Us
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="block w-full rounded-md px-3 py-2.5 text-left font-mono text-xs uppercase tracking-[0.16em] text-muted transition-colors hover:bg-surface-hover hover:text-ink"
              >
                Contact Form
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
