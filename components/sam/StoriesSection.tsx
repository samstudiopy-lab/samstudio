"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Calendar, Film, MapPin, X } from "lucide-react";
import type { CategoryRecord, EventRecord } from "@/types/content";
import { extractYouTubeId } from "./studio-defaults";

interface StoriesSectionProps {
  stories: EventRecord[];
  categories: CategoryRecord[];
  isSample?: boolean;
}

function getCategoryLabel(categoryId: string, categories: CategoryRecord[]): string {
  const match = categories.find((c) => c.id === categoryId || c.slug === categoryId);
  return match?.name || categoryId || "Wedding Story";
}

export function StoriesSection({
  stories,
  categories,
  isSample = false
}: StoriesSectionProps) {
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const activeStory = activeStoryIndex !== null ? stories[activeStoryIndex] ?? null : null;

  const openStory = (index: number) => {
    setActiveStoryIndex(index);
    setActivePhotoIndex(0);
  };

  const closeStory = useCallback(() => {
    setActiveStoryIndex(null);
  }, []);

  const prevStory = useCallback(() => {
    if (activeStoryIndex === null || stories.length === 0) return;
    setActiveStoryIndex((activeStoryIndex - 1 + stories.length) % stories.length);
    setActivePhotoIndex(0);
  }, [activeStoryIndex, stories.length]);

  const nextStory = useCallback(() => {
    if (activeStoryIndex === null || stories.length === 0) return;
    setActiveStoryIndex((activeStoryIndex + 1) % stories.length);
    setActivePhotoIndex(0);
  }, [activeStoryIndex, stories.length]);

  useEffect(() => {
    if (activeStoryIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeStory();
      if (e.key === "ArrowLeft" && activeStory) {
        setActivePhotoIndex((prev) =>
          (prev - 1 + activeStory.photos.length) % activeStory.photos.length
        );
      }
      if (e.key === "ArrowRight" && activeStory) {
        setActivePhotoIndex((prev) => (prev + 1) % activeStory.photos.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeStory, activeStoryIndex, closeStory]);

  const leadStory = stories[0];
  const secondaryStories = stories.slice(1, 5);
  const youtubeId = activeStory?.videoUrl ? extractYouTubeId(activeStory.videoUrl) : null;

  return (
    <section id="stories" className="bg-ivory py-24 text-charcoal sm:py-32">
      <div className="editorial-container">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-dark">
              Featured Wedding Stories
            </p>
            <h2 className="mt-3 font-serif text-4xl font-normal leading-[1.02] tracking-editorial sm:text-6xl">
              Stories That Stay <em className="italic text-gold-dark">Forever.</em>
            </h2>
          </div>
          <div className="flex flex-col items-start gap-2 md:items-end">
            {isSample && (
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-soft-grey">
                Sample Portfolio Preview — Publish Stories in Admin
              </span>
            )}
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-charcoal transition-colors hover:text-gold-dark"
            >
              View Complete Archive <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

        {/* Lead Editorial Spread */}
        {leadStory && (
          <motion.article
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.8 }}
            className="mt-14 grid items-center gap-10 border-b border-charcoal/15 pb-14 lg:grid-cols-12"
          >
            <button
              type="button"
              onClick={() => openStory(0)}
              className="group relative aspect-[16/10] w-full overflow-hidden bg-charcoal/5 lg:col-span-7"
            >
              <img
                src={leadStory.coverPhoto}
                alt={leadStory.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute bottom-5 left-5 bg-charcoal/80 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.24em] text-ivory backdrop-blur-sm">
                {getCategoryLabel(leadStory.categoryId, categories)}
              </span>
            </button>

            <div className="lg:col-span-5">
              <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-soft-grey">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={12} className="text-gold-dark" />
                  {leadStory.eventDate}
                </span>
                {leadStory.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={12} className="text-gold-dark" />
                    {leadStory.location}
                  </span>
                )}
              </div>

              <h3 className="mt-4 font-serif text-3xl font-normal leading-tight text-charcoal sm:text-5xl">
                {leadStory.coupleNames || leadStory.title}
              </h3>

              <p className="mt-4 text-sm leading-relaxed text-soft-grey sm:text-base">
                {leadStory.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => openStory(0)}
                  className="inline-flex items-center gap-3 bg-charcoal px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-gold hover:text-charcoal"
                >
                  View Full Story
                  <ArrowUpRight size={14} />
                </button>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-soft-grey">
                  {leadStory.photos.length} Photographs
                </span>
              </div>
            </div>
          </motion.article>
        )}

        {/* Secondary Staggered Editorial Stories */}
        {secondaryStories.length > 0 && (
          <div className="mt-14 grid gap-x-10 gap-y-14 md:grid-cols-2">
            {secondaryStories.map((story, idx) => {
              const actualIndex = idx + 1;
              return (
                <motion.article
                  key={story.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.7, delay: idx * 0.1 }}
                  className={`group flex flex-col ${idx % 2 === 1 ? "md:mt-12" : ""}`}
                >
                  <button
                    type="button"
                    onClick={() => openStory(actualIndex)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-charcoal/5"
                  >
                    <img
                      src={story.coverPhoto}
                      alt={story.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-4 top-4 bg-charcoal/75 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.22em] text-ivory backdrop-blur-sm">
                      {getCategoryLabel(story.categoryId, categories)}
                    </span>
                  </button>

                  <div className="mt-5 flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-soft-grey">
                    <span>{story.eventDate}</span>
                    {story.location && <span>• {story.location}</span>}
                  </div>

                  <h3 className="mt-2 font-serif text-3xl font-normal text-charcoal">
                    {story.coupleNames || story.title}
                  </h3>

                  <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-soft-grey">
                    {story.description}
                  </p>

                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => openStory(actualIndex)}
                      className="inline-flex items-center gap-2 border-b border-charcoal/30 pb-1 font-mono text-[10px] uppercase tracking-[0.22em] text-charcoal transition-colors hover:border-gold-dark hover:text-gold-dark"
                    >
                      View Full Story <ArrowUpRight size={13} />
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Full-Screen Wedding Story Gallery Modal */}
      <AnimatePresence>
        {activeStory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex flex-col overflow-y-auto bg-charcoal text-ivory"
          >
            {/* Top bar */}
            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-ivory/10 bg-charcoal/90 px-6 py-4 backdrop-blur-md">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
                  {getCategoryLabel(activeStory.categoryId, categories)} • {activeStory.eventDate}
                </p>
                <h3 className="font-serif text-2xl font-normal text-ivory sm:text-3xl">
                  {activeStory.coupleNames || activeStory.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={closeStory}
                aria-label="Close story"
                className="inline-flex h-10 w-10 items-center justify-center border border-ivory/20 text-ivory transition-colors hover:border-gold hover:text-gold"
              >
                <X size={20} />
              </button>
            </div>

            {/* Main stage */}
            <div className="editorial-container flex-1 py-8">
              <div className="relative mx-auto max-w-5xl overflow-hidden bg-black">
                <AnimatePresence mode="wait">
                  {activeStory.photos[activePhotoIndex] && (
                    <motion.img
                      key={activeStory.photos[activePhotoIndex].url}
                      src={activeStory.photos[activePhotoIndex].url}
                      alt={activeStory.photos[activePhotoIndex].alt || activeStory.title}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      className="max-h-[68vh] w-full object-contain"
                    />
                  )}
                </AnimatePresence>

                {activeStory.photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhotoIndex(
                          (prev) => (prev - 1 + activeStory.photos.length) % activeStory.photos.length
                        )
                      }
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 bg-charcoal/75 p-3 text-ivory hover:bg-gold hover:text-charcoal"
                    >
                      <ArrowLeft size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhotoIndex((prev) => (prev + 1) % activeStory.photos.length)
                      }
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 bg-charcoal/75 p-3 text-ivory hover:bg-gold hover:text-charcoal"
                    >
                      <ArrowRight size={18} />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnail strip */}
              {activeStory.photos.length > 1 && (
                <div className="mx-auto mt-4 flex max-w-5xl gap-2 overflow-x-auto pb-2">
                  {activeStory.photos.map((photo, idx) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setActivePhotoIndex(idx)}
                      className={`h-16 w-24 shrink-0 overflow-hidden border-2 transition-all ${
                        idx === activePhotoIndex ? "border-gold opacity-100" : "border-transparent opacity-50 hover:opacity-85"
                      }`}
                    >
                      <img src={photo.url} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Story Details & Optional Cinematic Film */}
              <div className="mx-auto mt-8 grid max-w-5xl gap-8 border-t border-ivory/15 pt-8 md:grid-cols-12">
                <div className="md:col-span-7">
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-gold">
                    {activeStory.location || "Destination Celebration"}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-ivory/80 sm:text-base">
                    {activeStory.description}
                  </p>
                </div>

                {activeStory.videoUrl && (
                  <div className="md:col-span-5">
                    <p className="mb-2 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-gold">
                      <Film size={13} /> Wedding Film
                    </p>
                    {youtubeId ? (
                      <div className="aspect-video w-full overflow-hidden border border-ivory/15">
                        <iframe
                          src={`https://www.youtube.com/embed/${youtubeId}`}
                          title={activeStory.title}
                          allowFullScreen
                          className="h-full w-full"
                        />
                      </div>
                    ) : (
                      <video
                        src={activeStory.videoUrl}
                        controls
                        className="aspect-video w-full border border-ivory/15 bg-black"
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Previous & Next Story Navigation */}
              {stories.length > 1 && (
                <div className="mx-auto mt-10 flex max-w-5xl items-center justify-between border-t border-ivory/15 pt-6">
                  <button
                    type="button"
                    onClick={prevStory}
                    className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ivory/80 hover:text-gold"
                  >
                    <ArrowLeft size={15} /> Previous Story
                  </button>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
                    Story {(activeStoryIndex ?? 0) + 1} of {stories.length}
                  </span>
                  <button
                    type="button"
                    onClick={nextStory}
                    className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ivory/80 hover:text-gold"
                  >
                    Next Story <ArrowRight size={15} />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
