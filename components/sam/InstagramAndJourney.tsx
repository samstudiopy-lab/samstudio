"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Instagram } from "lucide-react";
import type { EventRecord } from "@/types/content";
import { JOURNEY_MILESTONES } from "./studio-defaults";

const FALLBACK_GALLERY = [
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80"
];

export function InstagramGallerySection({
  events,
  instagramUrl
}: {
  events: EventRecord[];
  instagramUrl: string;
}) {
  const recentPhotos = events
    .flatMap((event) =>
      event.photos.map((photo) => ({
        url: photo.url,
        alt: photo.alt || event.title,
        caption: event.coupleNames || event.title
      }))
    )
    .slice(0, 8);

  const tiles =
    recentPhotos.length >= 4
      ? recentPhotos
      : FALLBACK_GALLERY.map((url, idx) => ({
          url,
          alt: `SAM STUDIO frame ${idx + 1}`,
          caption: "@samstudio.official"
        }));

  return (
    <section id="instagram" className="bg-ivory py-24 text-charcoal sm:py-32">
      <div className="editorial-container">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-dark">
              Instagram Journal
            </p>
            <h2 className="mt-3 font-serif text-4xl font-normal leading-[1.02] tracking-editorial sm:text-6xl">
              A Glimpse Into <em className="italic text-gold-dark">Our World.</em>
            </h2>
          </div>

          <a
            href={instagramUrl || "https://www.instagram.com/samstudio.official/"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 border border-charcoal px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-charcoal transition-colors hover:bg-charcoal hover:text-ivory"
          >
            <Instagram size={15} />
            Follow SAM STUDIO
            <ArrowUpRight size={14} />
          </a>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {tiles.map((tile, idx) => (
            <motion.a
              key={`${tile.url}-${idx}`}
              href={instagramUrl || "https://www.instagram.com/samstudio.official/"}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: (idx % 4) * 0.06 }}
              className="group relative aspect-square overflow-hidden bg-charcoal/5"
            >
              <img
                src={tile.url}
                alt={tile.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
              />
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-charcoal/80 via-charcoal/15 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-gold">
                  <Instagram size={11} /> {tile.caption}
                </span>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function OurJourneySection() {
  return (
    <section id="journey" className="bg-charcoal py-24 text-ivory sm:py-32">
      <div className="editorial-container">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold">
            Our Journey
          </p>
          <h2 className="mt-3 font-serif text-4xl font-normal leading-[1.02] tracking-editorial text-ivory sm:text-6xl">
            Crafted Through Time, <em className="italic text-gold">Frame By Frame.</em>
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-ivory/70 sm:text-base">
            From our earliest days behind the camera to directing multi-day destination wedding films, our philosophy has never changed: honour the people, respect the light, and preserve the truth of every celebration.
          </p>
        </div>

        <div className="relative mt-16 border-l border-gold/30 pl-8 sm:pl-12">
          <div className="space-y-16">
            {JOURNEY_MILESTONES.map((step, idx) => (
              <motion.div
                key={step.year}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, delay: idx * 0.08 }}
                className="relative grid items-center gap-8 lg:grid-cols-12"
              >
                <span className="absolute -left-[37px] top-2 h-2.5 w-2.5 rounded-full border border-gold bg-charcoal sm:-left-[53px]" />

                <div className="lg:col-span-5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-gold">
                    {step.year} — {step.tag}
                  </span>
                  <h3 className="mt-2 font-serif text-3xl font-normal text-ivory">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ivory/70">
                    {step.caption}
                  </p>
                </div>

                <div className="overflow-hidden bg-black/40 lg:col-span-7">
                  <div className="aspect-[16/9] overflow-hidden">
                    <img
                      src={step.image}
                      alt={step.title}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-90 transition-transform duration-700 hover:scale-105"
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
