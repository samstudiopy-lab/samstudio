"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  X,
  ZoomIn,
  ZoomOut
} from "lucide-react";
import type { EventDocument } from "@/types/event";

interface LightboxModalProps {
  event: EventDocument | null;
  initialIndex: number;
  onClose: () => void;
}

export function LightboxModal({
  event,
  initialIndex,
  onClose
}: LightboxModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const currentKey = `${event?.id ?? ""}-${initialIndex}`;
  const [viewState, setViewState] = useState<{
    key: string;
    index: number;
    zoomed: boolean;
  }>({ key: currentKey, index: initialIndex, zoomed: false });

  const photos = event?.photos ?? [];
  const total = photos.length;
  const currentIndex = viewState.key === currentKey ? viewState.index : initialIndex;
  const isZoomed = viewState.key === currentKey ? viewState.zoomed : false;

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setViewState((prev) => {
      const idx = prev.key === currentKey ? prev.index : initialIndex;
      return { key: currentKey, index: (idx + 1) % total, zoomed: false };
    });
  }, [currentKey, initialIndex, total]);

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setViewState((prev) => {
      const idx = prev.key === currentKey ? prev.index : initialIndex;
      return {
        key: currentKey,
        index: (idx - 1 + total) % total,
        zoomed: false
      };
    });
  }, [currentKey, initialIndex, total]);

  useEffect(() => {
    if (!event) return undefined;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [event, goNext, goPrev, onClose]);

  const activePhoto = photos[currentIndex];

  return (
    <AnimatePresence>
      {event && activePhoto && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Lightbox viewer for ${event.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#09090B]/95 backdrop-blur-md"
        >
          {/* Top Toolbar */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                {event.category} · {event.eventDate}
              </p>
              <h2 className="truncate font-display text-sm font-medium text-white sm:text-base">
                {event.title}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <span className="mr-2 font-mono text-xs tabular-nums tracking-[0.14em] text-zinc-300">
                {String(currentIndex + 1).padStart(2, "0")} /{" "}
                {String(total).padStart(2, "0")}
              </span>

              <button
                type="button"
                onClick={() =>
                  setViewState({
                    key: currentKey,
                    index: currentIndex,
                    zoomed: !isZoomed
                  })
                }
                aria-label={isZoomed ? "Zoom out" : "Zoom in"}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-white/5 text-zinc-200 transition-colors hover:border-[#C89B6E] hover:text-white"
              >
                {isZoomed ? (
                  <ZoomOut className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ZoomIn className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <a
                href={activePhoto.url}
                target="_blank"
                rel="noopener noreferrer"
                download
                aria-label="Download original frame"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-white/5 text-zinc-200 transition-colors hover:border-[#C89B6E] hover:text-white"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close lightbox"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-white/5 text-zinc-200 transition-colors hover:border-[#C89B6E] hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Center Darkroom Stage */}
          <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-4 sm:px-14">
            {total > 1 && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photo"
                className="absolute left-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-sm transition-colors hover:border-[#C89B6E] sm:left-6"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            )}

            <motion.div
              key={activePhoto.id}
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              onClick={() =>
                setViewState({
                  key: currentKey,
                  index: currentIndex,
                  zoomed: !isZoomed
                })
              }
              className={`relative h-full w-full max-w-6xl cursor-zoom-in overflow-hidden ${
                isZoomed ? "cursor-zoom-out" : ""
              }`}
            >
              <Image
                src={activePhoto.url}
                alt={activePhoto.alt}
                fill
                priority
                sizes="100vw"
                className={`object-contain transition-transform duration-300 ease-out ${
                  isZoomed ? "scale-150" : "scale-100"
                }`}
              />
            </motion.div>

            {total > 1 && (
              <button
                type="button"
                onClick={goNext}
                aria-label="Next photo"
                className="absolute right-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-sm transition-colors hover:border-[#C89B6E] sm:right-6"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Bottom Caption & Clickable Filmstrip */}
          <div className="border-t border-white/10 bg-black/60 px-4 py-3 sm:px-6">
            <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-zinc-300">
                {activePhoto.caption ?? activePhoto.alt}
              </p>

              <div
                aria-label="Lightbox filmstrip"
                className="flex items-center gap-1.5 overflow-x-auto pb-1"
              >
                {photos.map((photo, idx) => {
                  const isActive = idx === currentIndex;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() =>
                        setViewState({
                          key: currentKey,
                          index: idx,
                          zoomed: false
                        })
                      }
                      aria-label={`Jump to frame ${idx + 1}`}
                      className={`relative h-10 w-14 shrink-0 overflow-hidden rounded-sm border transition-all ${
                        isActive
                          ? "border-white opacity-100 ring-1 ring-white"
                          : "border-white/15 opacity-50 hover:opacity-85"
                      }`}
                    >
                      <Image
                        src={photo.url}
                        alt={photo.alt}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
