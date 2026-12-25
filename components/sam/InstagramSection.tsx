"use client";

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

  return (
    <section
      id="instagram"
      aria-labelledby="instagram-heading"
      className="bg-[#fbfaf7] px-4 py-24 text-charcoal sm:px-6 sm:py-32"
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
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#f4b400] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#f4b400]/25 transition-transform hover:-translate-y-0.5"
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
              className={`w-full max-w-[340px] overflow-hidden rounded-2xl border-[5px] border-white bg-white shadow-[0_18px_50px_rgba(45,35,20,0.18)] ${
                index === 1
                  ? "z-10 md:scale-105"
                  : index === 0
                    ? "md:-rotate-6 md:translate-x-3"
                    : "md:rotate-6 md:-translate-x-3"
              }`}
            >
              <iframe
                src={`https://www.instagram.com/reel/${reel.id}/embed/`}
                title={`Instagram Reel: ${reel.title}`}
                loading="lazy"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                allowFullScreen
                scrolling="no"
                className="block aspect-[9/16] w-full border-0"
              />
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
