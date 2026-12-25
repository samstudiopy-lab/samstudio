"use client";

import { useState } from "react";
import Image from "next/image";
import { Expand, ImageOff } from "lucide-react";
import type { EventPhoto } from "@/types/event";

interface BentoGalleryProps {
  photos: EventPhoto[];
  eventTitle: string;
  onSelectPhoto: (index: number) => void;
}

/**
 * Returns responsive Tailwind grid-span classes for any photo count from 1 to 10
 * so every layout forms a balanced rectangular composition with zero orphaned cells.
 */
function getBentoCellClasses(total: number, index: number): string {
  switch (total) {
    case 1:
      return "col-span-2 md:col-span-6 lg:col-span-12 aspect-[16/9] min-h-[320px]";
    case 2:
      return "col-span-2 md:col-span-3 lg:col-span-6 aspect-[4/3] min-h-[260px]";
    case 3:
      if (index === 0) {
        return "col-span-2 md:col-span-6 lg:col-span-8 lg:row-span-2 min-h-[280px] lg:min-h-[460px]";
      }
      return "col-span-1 md:col-span-3 lg:col-span-4 min-h-[220px]";
    case 4:
      if (index === 0) {
        return "col-span-2 md:col-span-6 lg:col-span-6 lg:row-span-2 min-h-[280px] lg:min-h-[460px]";
      }
      if (index === 1) {
        return "col-span-2 md:col-span-6 lg:col-span-6 min-h-[220px]";
      }
      return "col-span-1 md:col-span-3 lg:col-span-3 min-h-[220px]";
    case 5:
      if (index === 0) return "col-span-2 md:col-span-4 lg:col-span-7 min-h-[260px]";
      if (index === 1) return "col-span-2 md:col-span-2 lg:col-span-5 min-h-[260px]";
      return "col-span-1 md:col-span-2 lg:col-span-4 min-h-[220px]";
    case 6:
      if (index === 0 || index === 5) {
        return "col-span-2 md:col-span-6 lg:col-span-6 min-h-[240px]";
      }
      return "col-span-1 md:col-span-3 lg:col-span-3 min-h-[240px]";
    case 7:
      if (index === 0) {
        return "col-span-2 md:col-span-6 lg:col-span-6 lg:row-span-2 min-h-[280px] lg:min-h-[440px]";
      }
      if (index >= 1 && index <= 4) {
        return "col-span-1 md:col-span-3 lg:col-span-3 min-h-[210px]";
      }
      return "col-span-1 md:col-span-3 lg:col-span-6 min-h-[240px]";
    case 8:
      if (index === 0) return "col-span-2 md:col-span-6 lg:col-span-6 min-h-[240px]";
      if (index === 1 || index === 2) {
        return "col-span-1 md:col-span-3 lg:col-span-3 min-h-[240px]";
      }
      if (index >= 3 && index <= 5) {
        return "col-span-1 md:col-span-2 lg:col-span-4 min-h-[220px]";
      }
      return "col-span-1 md:col-span-3 lg:col-span-6 min-h-[240px]";
    case 9:
      if (index <= 1) return "col-span-1 md:col-span-3 lg:col-span-6 min-h-[240px]";
      if (index <= 4) return "col-span-1 md:col-span-2 lg:col-span-4 min-h-[220px]";
      return "col-span-1 md:col-span-3 lg:col-span-3 min-h-[200px]";
    default:
      // 10 photos (max capacity)
      if (index === 0) {
        return "col-span-2 md:col-span-6 lg:col-span-6 lg:row-span-2 min-h-[280px] lg:min-h-[440px]";
      }
      if (index >= 1 && index <= 4) {
        return "col-span-1 md:col-span-3 lg:col-span-3 min-h-[210px]";
      }
      if (index >= 5 && index <= 7) {
        return "col-span-1 md:col-span-2 lg:col-span-4 min-h-[220px]";
      }
      return "col-span-1 md:col-span-3 lg:col-span-6 min-h-[240px]";
  }
}

export function BentoGallery({
  photos,
  eventTitle,
  onSelectPhoto
}: BentoGalleryProps) {
  const [loadedMap, setLoadedMap] = useState<Record<string, boolean>>({});
  const [errorMap, setErrorMap] = useState<Record<string, boolean>>({});

  const visiblePhotos = photos.slice(0, 10);
  const total = visiblePhotos.length;

  return (
    <div
      role="region"
      aria-label={`Photo gallery for ${eventTitle}`}
      className="grid grid-cols-2 gap-2.5 md:grid-cols-6 lg:grid-cols-12 lg:gap-3"
    >
      {visiblePhotos.map((photo, index) => {
        const isLoaded = Boolean(loadedMap[photo.id]);
        const hasError = Boolean(errorMap[photo.id]);
        const frameLabel = `${String(index + 1).padStart(2, "0")} / ${String(
          total
        ).padStart(2, "0")}`;

        return (
          <button
            key={photo.id}
            type="button"
            onClick={() => onSelectPhoto(index)}
            aria-label={`Open frame ${index + 1} of ${total}: ${photo.alt}`}
            className={`group relative overflow-hidden rounded-sm border border-hairline bg-surface text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${getBentoCellClasses(
              total,
              index
            )}`}
          >
            {!isLoaded && !hasError && (
              <div className="shimmer-surface absolute inset-0" aria-hidden="true" />
            )}

            {hasError ? (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-surface-hover px-4 text-center text-muted">
                <ImageOff className="h-5 w-5 text-accent" aria-hidden="true" />
                <span className="font-mono text-[10px] uppercase tracking-[0.14em]">
                  Frame Unavailable
                </span>
              </div>
            ) : (
              <Image
                src={photo.url}
                alt={photo.alt}
                fill
                loading="lazy"
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 45vw"
                onLoad={() =>
                  setLoadedMap((prev) => ({ ...prev, [photo.id]: true }))
                }
                onError={() =>
                  setErrorMap((prev) => ({ ...prev, [photo.id]: true }))
                }
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            )}

            {/* Editorial Hover Scrim */}
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/75 via-black/10 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
              <div className="flex justify-end">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-black/50 text-white backdrop-blur-sm">
                  <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>

              <div className="flex items-end justify-between gap-2">
                <p className="line-clamp-1 text-xs font-medium text-white">
                  {photo.caption ?? photo.alt}
                </p>
                <span className="shrink-0 font-mono text-[10px] tabular-nums tracking-[0.14em] text-zinc-200">
                  {frameLabel}
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
