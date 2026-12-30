"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Camera,
  Check,
  ChevronRight,
  Clapperboard,
  IdCard,
  Sparkles
} from "lucide-react";

interface DeckCard {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
}

const DECK_CARDS: DeckCard[] = [
  {
    id: "deck-01",
    title: "Studio Portraiture",
    caption: "White Town Studio · Calibrated Lighting",
    imageUrl:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85"
  },
  {
    id: "deck-02",
    title: "Outdoor Editorial",
    caption: "Promenade Beach · Natural Light",
    imageUrl:
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1000&q=85"
  },
  {
    id: "deck-03",
    title: "Corporate & Commercial",
    caption: "Auroville & Puducherry · 4K Cinema",
    imageUrl:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=85"
  },
  {
    id: "deck-04",
    title: "Event Coverage",
    caption: "Live Sync · Same-Evening Archive",
    imageUrl:
      "https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=1000&q=85"
  }
];

interface CraftItem {
  title: string;
  description: string;
  icon: "id" | "camera" | "video" | "event";
}

const CRAFT_ITEMS: CraftItem[] = [
  {
    title: "Passport & Studio Portraits",
    description:
      "Quick, calibrated studio lighting for official IDs, visas, and executive portraits in White Town, Pondicherry.",
    icon: "id"
  },
  {
    title: "Indoor & Outdoor Shoots",
    description:
      "Personalized sessions for weddings, engagements, maternity, and cultural gatherings across Puducherry.",
    icon: "camera"
  },
  {
    title: "Corporate & Brand Videography",
    description:
      "High-contrast promotional films, architectural walkthroughs, and editorial reels for modern brands.",
    icon: "video"
  },
  {
    title: "Event Coverage & Live Sync",
    description:
      "Capture special moments with professional photography and cinematography synced live to our archive.",
    icon: "event"
  }
];

function CraftIcon({ type }: { type: CraftItem["icon"] }) {
  switch (type) {
    case "id":
      return <IdCard className="h-4 w-4" aria-hidden="true" />;
    case "camera":
      return <Camera className="h-4 w-4" aria-hidden="true" />;
    case "video":
      return <Clapperboard className="h-4 w-4" aria-hidden="true" />;
    case "event":
      return <Sparkles className="h-4 w-4" aria-hidden="true" />;
  }
}

interface StudioCraftShowcaseProps {
  onBookSession: (sessionLabel?: string) => void;
}

export function StudioCraftShowcase({ onBookSession }: StudioCraftShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const cycleDeck = () => {
    setActiveIdx((prev) => (prev + 1) % DECK_CARDS.length);
  };

  return (
    <section
      aria-label="Professional Photography and Videography"
      className="border-t border-hairline bg-canvas"
    >
      <div className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left 5 Columns: Interactive Fanned Photo Card Stack */}
          <div className="flex flex-col items-center lg:col-span-5">
            <div
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              onClick={cycleDeck}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  cycleDeck();
                }
              }}
              aria-label="Cycle studio photography deck"
              className="relative h-[400px] w-full max-w-[360px] cursor-pointer select-none sm:h-[450px] sm:max-w-[400px]"
            >
              {DECK_CARDS.map((card, idx) => {
                const offset =
                  (idx - activeIdx + DECK_CARDS.length) % DECK_CARDS.length;
                const isFront = offset === 0;

                // Fan out when hovered, tight stack at rest
                const restRotate = offset === 0 ? 0 : -offset * 3.5;
                const hoverRotate =
                  offset === 0 ? 0 : offset % 2 === 1 ? -offset * 7 : offset * 5;
                const rotate = isHovered ? hoverRotate : restRotate;

                const restX = -offset * 6;
                const hoverX =
                  offset === 0 ? 0 : offset % 2 === 1 ? -offset * 18 : offset * 12;
                const translateX = isHovered ? hoverX : restX;
                const translateY = offset * 6;
                const scale = 1 - offset * 0.04;
                const zIndex = DECK_CARDS.length - offset;

                return (
                  <motion.div
                    key={card.id}
                    animate={
                      prefersReducedMotion
                        ? { opacity: isFront ? 1 : 0 }
                        : {
                            rotate,
                            x: translateX,
                            y: translateY,
                            scale,
                            opacity: 1 - offset * 0.12
                          }
                    }
                    transition={{
                      type: "spring",
                      stiffness: 240,
                      damping: 22
                    }}
                    style={{ zIndex }}
                    className="absolute inset-0 overflow-hidden rounded-xl border border-hairline bg-surface shadow-2xl"
                  >
                    <Image
                      src={card.imageUrl}
                      alt={card.title}
                      fill
                      sizes="(max-width: 640px) 360px, 400px"
                      className="object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-300">
                        {String(idx + 1).padStart(2, "0")} /{" "}
                        {String(DECK_CARDS.length).padStart(2, "0")} ·{" "}
                        {card.caption}
                      </p>
                      <p className="mt-1 font-display text-xl font-medium tracking-editorial text-white">
                        {card.title}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Deck Controls */}
            <div className="mt-6 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              <span>HOVER TO FAN · CLICK TO CYCLE</span>
              <button
                type="button"
                onClick={cycleDeck}
                aria-label="Next studio card"
                className="inline-flex h-7 w-7 items-center justify-center rounded border border-hairline bg-surface text-ink transition-colors hover:border-accent"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right 7 Columns: Professional Photography & Videography List */}
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
              STUDIO CRAFT · PONDICHERRY
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-editorial text-ink sm:text-5xl">
              Professional Photography &amp; Videography
            </h2>
            <p className="mt-4 max-w-measure text-sm leading-relaxed text-muted sm:text-base">
              Capture every milestone with Sam Studio’s high-contrast editorial
              photo and video services. From calibrated studio portraits to
              coastal wedding films in Puducherry, we deliver precision in every
              frame.
            </p>

            <div className="mt-8 space-y-5 border-t border-hairline pt-8">
              {CRAFT_ITEMS.map((item) => (
                <div
                  key={item.title}
                  className="group flex items-start gap-4 rounded-lg border border-transparent p-2 transition-colors hover:border-hairline hover:bg-surface/60"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-accent text-accent-ink">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-muted">
                        <CraftIcon type={item.icon} />
                      </span>
                      <h3 className="font-display text-base font-semibold text-ink sm:text-lg">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
                Let’s create memories together. Book your Pondicherry session
                today.
              </p>

              <button
                type="button"
                onClick={() => onBookSession("General Studio Inquiry")}
                className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent-ink transition-opacity hover:opacity-90"
              >
                Book Session
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
