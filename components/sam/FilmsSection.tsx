"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Maximize2, Pause, Play, X } from "lucide-react";
import type { FilmRecord } from "@/types/content";
import { extractYouTubeId } from "./studio-defaults";

interface FilmsSectionProps {
  films: FilmRecord[];
  youtubeChannelUrl: string;
}

export function FilmsSection({ films, youtubeChannelUrl }: FilmsSectionProps) {
  const [activeFilm, setActiveFilm] = useState<FilmRecord | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);

  const togglePlayPause = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      void videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void playerContainerRef.current.requestFullscreen();
    }
  };

  const activeYoutubeId = activeFilm ? extractYouTubeId(activeFilm.youtubeUrl) : null;

  return (
    <section
      id="films"
      className="border-t border-charcoal/10 bg-ivory py-24 text-charcoal sm:py-32"
    >
      <div className="editorial-container">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold-dark">
              Cinematic Films
            </p>
            <h2 className="mt-3 font-serif text-4xl font-normal leading-[1.02] tracking-editorial sm:text-6xl">
              More Than Pictures.{" "}
              <em className="italic text-gold-dark">A Lifetime Of Emotions.</em>
            </h2>
          </div>

          {youtubeChannelUrl && (
            <a
              href={youtubeChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-charcoal/25 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.22em] text-charcoal transition-colors hover:border-gold hover:bg-gold hover:text-charcoal"
            >
              Watch on YouTube
            </a>
          )}
        </div>

        <div className="mt-14 grid gap-10 md:grid-cols-2">
          {films.map((film, idx) => {
            const ytId = extractYouTubeId(film.youtubeUrl);
            const thumb =
              film.thumbnailUrl ||
              (ytId ? `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg` : "");

            return (
              <motion.article
                key={film.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.7, delay: idx * 0.1 }}
                className="group"
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveFilm(film);
                    setIsPlaying(true);
                  }}
                  className="relative aspect-video w-full overflow-hidden bg-charcoal text-left"
                >
                  {thumb && (
                    <img
                      src={thumb}
                      alt={film.title}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105 group-hover:opacity-100"
                    />
                  )}
                  <div className="absolute inset-0 bg-charcoal/30 transition-colors group-hover:bg-charcoal/20" />

                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full border border-ivory/60 bg-charcoal/60 text-ivory backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-hover:border-gold group-hover:bg-gold group-hover:text-charcoal">
                      <Play size={22} className="ml-0.5" />
                    </span>
                  </div>

                  {film.duration && (
                    <span className="absolute bottom-4 right-4 bg-charcoal/80 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-ivory">
                      {film.duration}
                    </span>
                  )}
                </button>

                <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-charcoal/15 pb-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold-dark">
                      {film.category || "Wedding Film"}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-normal text-charcoal sm:text-3xl">
                      {film.title}
                    </h3>
                    {film.coupleNames && (
                      <p className="mt-1 text-xs text-soft-grey">{film.coupleNames}</p>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Custom Video Player Modal */}
      <AnimatePresence>
        {activeFilm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-charcoal/95 p-4 backdrop-blur-md"
            onClick={() => setActiveFilm(null)}
          >
            <div
              ref={playerContainerRef}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl bg-black text-ivory shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-ivory/10 px-6 py-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-gold">
                    {activeFilm.category}
                  </p>
                  <h3 className="font-serif text-2xl text-ivory">{activeFilm.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    aria-label="Toggle fullscreen"
                    className="inline-flex h-9 w-9 items-center justify-center border border-ivory/20 text-ivory hover:border-gold hover:text-gold"
                  >
                    <Maximize2 size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveFilm(null)}
                    aria-label="Close film player"
                    className="inline-flex h-9 w-9 items-center justify-center border border-ivory/20 text-ivory hover:border-gold hover:text-gold"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="relative aspect-video w-full bg-black">
                {activeYoutubeId ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${activeYoutubeId}?autoplay=1&rel=0`}
                    title={activeFilm.title}
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full"
                  />
                ) : activeFilm.youtubeUrl ? (
                  <>
                    <video
                      ref={videoRef}
                      src={activeFilm.youtubeUrl}
                      autoPlay
                      playsInline
                      className="h-full w-full"
                    />
                    <button
                      type="button"
                      onClick={togglePlayPause}
                      aria-label={isPlaying ? "Pause video" : "Play video"}
                      className="absolute bottom-4 left-4 inline-flex items-center gap-2 bg-charcoal/80 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory hover:bg-gold hover:text-charcoal"
                    >
                      {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                      {isPlaying ? "Pause" : "Play"}
                    </button>
                  </>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                    <p className="font-serif text-2xl text-gold">
                      Video Link Not Yet Connected
                    </p>
                    <p className="mt-2 max-w-md text-sm text-ivory/70">
                      Add a YouTube or video URL for &ldquo;{activeFilm.title}&rdquo; inside Admin &rarr; Cinematic Films to enable playback here.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
