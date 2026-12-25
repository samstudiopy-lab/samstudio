"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Film, Instagram, Play, X } from "lucide-react";

export interface InstagramReelItem {
  id: string;
  title: string;
  location: string;
  duration: string;
  category: string;
  posterUrl: string;
  /** Optional direct MP4 URL from Firebase Storage or CDN. */
  videoUrl?: string;
  /** Official Instagram Reel permalink (e.g. https://www.instagram.com/reel/XXXX/). */
  instagramUrl: string;
}

const REELS: InstagramReelItem[] = [
  {
    id: "reel-whitetown",
    title: "White Town Courtyard — Dusk Arrival",
    location: "White Town, Pondicherry",
    duration: "00:34",
    category: "WEDDING FILM",
    posterUrl:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=85",
    instagramUrl: "https://www.instagram.com/samstudio.official?utm_source=ig_web_button_share_sheet&gwpx=ZDNlZDc0MzIxNw=="
  },
  {
    id: "reel-promenade",
    title: "Promenade Beach — Golden Hour Motion",
    location: "Goubert Avenue, Pondicherry",
    duration: "00:26",
    category: "ENGAGEMENT",
    posterUrl:
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=85",
    instagramUrl: "https://www.instagram.com/samstudio.official?utm_source=ig_web_button_share_sheet&gwpx=ZDNlZDc0MzIxNw=="
  },
  {
    id: "reel-auroville",
    title: "Auroville Pavilion — Evening Acoustics",
    location: "Auroville, Puducherry",
    duration: "00:42",
    category: "CULTURAL",
    posterUrl:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=85",
    instagramUrl: "https://www.instagram.com/samstudio.official?utm_source=ig_web_button_share_sheet&gwpx=ZDNlZDc0MzIxNw=="
  },
  {
    id: "reel-serenity",
    title: "Serenity Beach — Dawn Monochrome Study",
    location: "Kottakuppam, Pondicherry",
    duration: "00:19",
    category: "PORTRAIT REEL",
    posterUrl:
      "https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=900&q=85",
    instagramUrl: "https://www.instagram.com/samstudio.official?utm_source=ig_web_button_share_sheet&gwpx=ZDNlZDc0MzIxNw=="
  }
];

function getInstagramEmbedUrl(permalink: string): string | null {
  const match = permalink.match(
    /^https?:\/\/(www\.)?instagram\.com\/(reel|p)\/([A-Za-z0-9_-]+)/
  );
  if (!match) return null;
  return `https://www.instagram.com/${match[2]}/${match[3]}/embed`;
}

export function InstagramReelsSection() {
  const [activeReel, setActiveReel] = useState<InstagramReelItem | null>(null);

  useEffect(() => {
    if (!activeReel) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveReel(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeReel]);

  const embedUrl = activeReel
    ? getInstagramEmbedUrl(activeReel.instagramUrl)
    : null;

  return (
    <section
      id="reels"
      aria-label="Instagram videos and motion archive"
      className="border-t border-hairline bg-surface/40"
    >
      <div className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-hairline pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
              05 / MOTION &amp; INSTAGRAM REELS
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-editorial text-ink sm:text-5xl">
              Moving Frames from Pondicherry
            </h2>
            <p className="mt-3 max-w-measure text-sm leading-relaxed text-muted">
              Short-form architectural reels, wedding highlights, and coastal
              motion studies published from{" "}
              <span className="font-mono text-ink">@samstudio.official</span>.
            </p>
          </div>

          <a
            href="https://www.instagram.com/samstudio.official?utm_source=ig_web_button_share_sheet&gwpx=ZDNlZDc0MzIxNw=="
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 w-fit items-center gap-2 rounded-md border border-hairline bg-surface px-4 font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-accent hover:bg-surface-hover"
          >
            <Instagram className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Follow @samstudio.official
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* 4-Column 9:16 Vertical Reels Grid */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {REELS.map((reel, idx) => (
            <button
              key={reel.id}
              type="button"
              onClick={() => setActiveReel(reel)}
              aria-label={`Play Instagram reel: ${reel.title}`}
              className="group relative aspect-[9/14] w-full overflow-hidden rounded-lg border border-hairline bg-surface text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Image
                src={reel.posterUrl}
                alt={reel.title}
                fill
                loading="lazy"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />

              {/* Dark Editorial Scrim */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/35"
              />

              {/* Top Telemetry Bar */}
              <div className="relative z-10 flex items-center justify-between p-4 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-200">
                <span className="border border-white/30 bg-black/50 px-2 py-0.5 backdrop-blur-sm">
                  {String(idx + 1).padStart(2, "0")} · {reel.category}
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums text-zinc-200">
                  <Film className="h-3 w-3" aria-hidden="true" />
                  {reel.duration}
                </span>
              </div>

              {/* Center Play Button */}
              <div className="absolute inset-0 z-10 flex items-center justify-center">
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-white/50 bg-black/60 text-white backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-hover:border-white group-hover:bg-white group-hover:text-black">
                  <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                </span>
              </div>

              {/* Bottom Caption */}
              <div className="absolute inset-x-0 bottom-0 z-10 p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-300">
                  {reel.location}
                </p>
                <h3 className="mt-1.5 font-display text-lg font-medium leading-snug tracking-editorial text-white">
                  {reel.title}
                </h3>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Darkroom Reel Modal */}
      {activeReel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeReel.title}
          onClick={() => setActiveReel(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-lg border border-white/15 bg-[#0A0A0A] text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                  {activeReel.category} · {activeReel.duration}
                </p>
                <h3 className="truncate font-display text-sm font-medium text-white">
                  {activeReel.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveReel(null)}
                aria-label="Close reel viewer"
                className="inline-flex h-8 w-8 items-center justify-center rounded border border-white/15 text-zinc-300 hover:border-white hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative aspect-[9/14] w-full bg-black">
              {activeReel.videoUrl ? (
                <video
                  src={activeReel.videoUrl}
                  poster={activeReel.posterUrl}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={activeReel.title}
                  className="h-full w-full border-0"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <div className="relative flex h-full w-full flex-col items-center justify-center p-6 text-center">
                  <Image
                    src={activeReel.posterUrl}
                    alt={activeReel.title}
                    fill
                    sizes="448px"
                    className="object-cover opacity-35"
                  />
                  <div className="relative z-10 flex flex-col items-center">
                    <Instagram
                      className="h-8 w-8 text-white"
                      aria-hidden="true"
                    />
                    <p className="mt-4 font-display text-lg font-medium text-white">
                      Watch on Instagram
                    </p>
                    <p className="mt-1 text-xs text-zinc-300">
                      {activeReel.location}
                    </p>
                    <a
                      href={activeReel.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex h-10 items-center gap-2 rounded-md bg-white px-4 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-black hover:bg-zinc-200"
                    >
                      Open @samstudio.official
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
