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
  maxItems?: number;
  showViewAllLink?: boolean;
}

function getCategoryLabel(categoryId: string, categories: CategoryRecord[]): string {
  const match = categories.find((c) => c.id === categoryId || c.slug === categoryId);
  return match?.name || categoryId || "Wedding Story";
}

export function StoriesSection({
  stories,
  categories,
  maxItems,
  showViewAllLink = true
}: StoriesSectionProps) {
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const visibleStories = typeof maxItems === "number" ? stories.slice(0, maxItems) : stories;
  const activeStory = activeStoryIndex !== null ? visibleStories[activeStoryIndex] ?? null : null;

  const openStory = (index: number) => {
    setActiveStoryIndex(index);
    setActivePhotoIndex(0);
  };

  const closeStory = useCallback(() => {
    setActiveStoryIndex(null);
  }, []);

  const prevStory = useCallback(() => {
    if (activeStoryIndex === null || visibleStories.length === 0) return;
    setActiveStoryIndex((activeStoryIndex - 1 + visibleStories.length) % visibleStories.length);
    setActivePhotoIndex(0);
  }, [activeStoryIndex, visibleStories.length]);

  const nextStory = useCallback(() => {
    if (activeStoryIndex === null || visibleStories.length === 0) return;
    setActiveStoryIndex((activeStoryIndex + 1) % visibleStories.length);
    setActivePhotoIndex(0);
  }, [activeStoryIndex, visibleStories.length]);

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
          {showViewAllLink && (
            <div className="flex flex-col items-start gap-2 md:items-end">
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-charcoal transition-colors hover:text-gold-dark"
              >
                View Full Portfolio <ArrowUpRight size={14} />
              </Link>
            </div>
          )}
        </div>

        {visibleStories.length === 0 && (
          <p className="mt-14 border-t border-charcoal/15 pt-10 text-sm text-soft-grey">
            No published portfolio stories yet. Add and publish stories in the admin console.
          </p>
        )}

        {/* Editorial Story Rows: Content Left, Auto-Cycling Image Right */}
        {visibleStories.length > 0 && (
          <div className="mt-10 divide-y divide-charcoal/15 border-t border-charcoal/15">
            {visibleStories.map((story, idx) => (
              <StoryShowcaseCard
                key={story.id}
                story={story}
                categoryLabel={getCategoryLabel(story.categoryId, categories)}
                isModalOpen={activeStoryIndex !== null}
                onOpen={() => openStory(idx)}
              />
            ))}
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

              {/* All Event Photographs Grid */}
              {activeStory.photos.length > 1 && (
                <div className="mx-auto mt-8 max-w-5xl border-t border-ivory/15 pt-6">
                  <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.24em] text-gold">
                    All Photographs ({activeStory.photos.length})
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {activeStory.photos.map((photo, idx) => (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setActivePhotoIndex(idx)}
                        className={`group relative aspect-[4/3] overflow-hidden border transition-all ${
                          idx === activePhotoIndex
                            ? "border-gold ring-1 ring-gold"
                            : "border-ivory/15 opacity-80 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={photo.url}
                          alt={photo.alt || `${activeStory.title} photo ${idx + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </button>
                    ))}
                  </div>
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

function StoryShowcaseCard({
  story,
  categoryLabel,
  isModalOpen,
  onOpen
}: {
  story: EventRecord;
  categoryLabel: string;
  isModalOpen: boolean;
  onOpen: () => void;
}) {
  const [slideIndex, setSlideIndex] = useState(0);
  const photos = story.photos;

  useEffect(() => {
    if (photos.length <= 1 || isModalOpen) return;
    const intervalId = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % photos.length);
    }, 2000);
    return () => window.clearInterval(intervalId);
  }, [photos.length, isModalOpen]);

  const currentPhoto = photos[slideIndex % Math.max(1, photos.length)];

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.6 }}
      className="grid items-center gap-8 py-10 lg:grid-cols-12"
    >
      {/* Left: Story Content */}
      <div className="lg:col-span-6">
        <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-soft-grey">
          <span className="bg-charcoal/8 px-2.5 py-1 text-charcoal">
            {categoryLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar size={12} className="text-gold-dark" />
            {story.eventDate}
          </span>
          {story.location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={12} className="text-gold-dark" />
              {story.location}
            </span>
          )}
        </div>

        <h3 className="mt-4 font-serif text-3xl font-normal leading-tight text-charcoal sm:text-4xl">
          {story.coupleNames || story.title}
        </h3>

        <p className="mt-3 max-w-xl line-clamp-3 text-sm leading-relaxed text-soft-grey sm:text-base">
          {story.description}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex items-center gap-3 bg-charcoal px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-gold hover:text-charcoal"
          >
            View Full Story
            <ArrowUpRight size={14} />
          </button>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-soft-grey">
            {photos.length} {photos.length === 1 ? "Photograph" : "Photographs"}
          </span>
        </div>
      </div>

      {/* Right: Compact Auto-Cycling Image (2s interval) */}
      <div className="lg:col-span-6">
        <button
          type="button"
          onClick={onOpen}
          aria-label={`View full story: ${story.title}`}
          className="group relative mx-auto block aspect-[16/10] w-full max-w-[460px] overflow-hidden rounded-xl bg-charcoal/5 shadow-sm lg:ml-auto lg:mr-0"
        >
          <AnimatePresence mode="wait">
            {currentPhoto && (
              <motion.img
                key={currentPhoto.url}
                src={currentPhoto.url}
                alt={currentPhoto.alt || story.title}
                initial={{ opacity: 0.35 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.35 }}
                transition={{ duration: 0.45 }}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            )}
          </AnimatePresence>

          {photos.length > 1 && (
            <span className="absolute bottom-3 right-3 rounded-full bg-charcoal/75 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-ivory backdrop-blur-sm">
              {String((slideIndex % photos.length) + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
            </span>
          )}
        </button>
      </div>
    </motion.article>
  );
}
