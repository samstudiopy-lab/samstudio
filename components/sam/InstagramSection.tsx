"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Instagram } from "lucide-react";

const INSTAGRAM_REELS = [
  {
    id: "DfXBE4WtK_d",
    title: "Little album holding large memories"
  },
  {
    id: "Dd6iplitcqs",
    title: "Engagement album memories"
  },
  {
    id: "DfPk50hqNBq",
    title: "Noir Rebellion — Visual Kei"
  }
];

export function InstagramSection({ instagramUrl }: { instagramUrl: string }) {
  const profileUrl =
    instagramUrl || "https://www.instagram.com/samstudio.official/";
  const [activeReelId, setActiveReelId] = useState<string | null>(null);
  const [resetCounts, setResetCounts] = useState<Record<string, number>>({});
  const activeReelIdRef = useRef<string | null>(null);
  const iframeRefs = useRef<Record<string, HTMLIFrameElement | null>>({});

  const activateReel = useCallback((nextId: string) => {
    const prevId = activeReelIdRef.current;
    if (prevId === nextId) return;

    activeReelIdRef.current = nextId;
    setActiveReelId(nextId);

    if (prevId) {
      setResetCounts((counts) => ({
        ...counts,
        [prevId]: (counts[prevId] ?? 0) + 1
      }));
    }
  }, []);

  const syncActiveIframe = useCallback(() => {
    const activeElement = document.activeElement;
    if (!(activeElement instanceof HTMLIFrameElement)) return;
    const matchedReel = INSTAGRAM_REELS.find(
      (reel) => iframeRefs.current[reel.id] === activeElement
    );
    if (matchedReel) {
      activateReel(matchedReel.id);
    }
  }, [activateReel]);

  useEffect(() => {
    const handleWindowBlur = () => {
      requestAnimationFrame(syncActiveIframe);
    };

    window.addEventListener("blur", handleWindowBlur);
    return () => window.removeEventListener("blur", handleWindowBlur);
  }, [syncActiveIframe]);

  useEffect(() => {
    if (!activeReelId) return;
    const intervalId = window.setInterval(syncActiveIframe, 250);
    return () => window.clearInterval(intervalId);
  }, [activeReelId, syncActiveIframe]);

  return (
    <section
      id="instagram"
      aria-labelledby="instagram-heading"
      className="bg-[#F5F5F5] px-4 py-24 text-charcoal sm:px-6 sm:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <header className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold-dark">
            @samstudio.official
          </p>
          <h2
            id="instagram-heading"
            className="mt-4 font-serif text-4xl font-normal leading-[1.05] tracking-editorial sm:text-6xl"
          >
            Explore our latest
            <br />
            captures on Instagram
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-soft-grey sm:text-base">
            A moment is just the beginning. We capture stories that reflect
            your true beauty.
          </p>
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-black/15 transition-transform hover:-translate-y-0.5 hover:bg-neutral-800"
          >
            <Instagram size={17} aria-hidden="true" />
            View on Instagram
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </header>

        <div className="mx-auto mt-14 grid max-w-5xl grid-cols-1 justify-items-center gap-7 md:grid-cols-3 md:items-center md:gap-0">
          {INSTAGRAM_REELS.map((reel, index) => (
            <article
              key={reel.id}
              onPointerEnter={() => {
                if (activeReelId && activeReelId !== reel.id) {
                  window.focus();
                }
              }}
              className={`w-full max-w-[340px] overflow-hidden rounded-2xl border-[5px] border-white bg-white shadow-[0_18px_50px_rgba(45,35,20,0.18)] ${
                index === 1
                  ? "z-10 md:scale-105"
                  : index === 0
                    ? "md:-rotate-6 md:translate-x-3"
                    : "md:rotate-6 md:-translate-x-3"
              }`}
            >
              <div className="relative aspect-[9/16] w-full overflow-hidden">
                <iframe
                  key={`${reel.id}-${resetCounts[reel.id] ?? 0}`}
                  ref={(el) => {
                    iframeRefs.current[reel.id] = el;
                  }}
                  src={`https://www.instagram.com/reel/${reel.id}/embed/`}
                  title={`Instagram Reel: ${reel.title}`}
                  loading="lazy"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                  allowFullScreen
                  scrolling="no"
                  className="absolute inset-0 block h-full w-full border-0"
                  style={{ width: "100%", height: "100%" }}
                />
              </div>
            </article>
          ))}
        </div>

        <p className="mt-10 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-soft-grey">
          Follow our latest stories at{" "}
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-charcoal underline decoration-gold underline-offset-4"
          >
            @samstudio.official
          </a>
        </p>
      </div>
    </section>
  );
}
