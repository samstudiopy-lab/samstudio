"use client";

import { ArrowUpRight, Camera, Compass, Film, Sparkles } from "lucide-react";

interface StudioDiscipline {
  index: string;
  title: string;
  tag: string;
  description: string;
  deliverable: string;
  icon: "camera" | "compass" | "film" | "sparkles";
}

const DISCIPLINES: StudioDiscipline[] = [
  {
    index: "01",
    title: "Editorial Weddings & Celebrations",
    tag: "DOCUMENTARY",
    description:
      "Unscripted, medium-format and digital coverage of multi-day celebrations. Engineered for natural light, architectural framing, and quiet emotional precision.",
    deliverable: "10-FRAME LIVE PREVIEW · FULL ARCHIVE",
    icon: "camera"
  },
  {
    index: "02",
    title: "Cultural Galas & Exhibitions",
    tag: "INSTITUTIONAL",
    description:
      "Discreet, press-ready documentation for museum vernissages, private collector salons, and keynote evenings with real-time mobile-to-web delivery.",
    deliverable: "SAME-EVENING LIVE SYNC",
    icon: "sparkles"
  },
  {
    index: "03",
    title: "Architectural & Spatial Studies",
    tag: "MONOGRAPH",
    description:
      "Precision perspective studies of pavilions, hospitality interiors, and temporary installations captured at twilight and dawn.",
    deliverable: "CALIBRATED COLOR · PRINT READY",
    icon: "compass"
  },
  {
    index: "04",
    title: "Private Commission Portraiture",
    tag: "PORTRAITURE",
    description:
      "Intimate on-location sittings and behind-the-scenes visual essays curated with archival tonal discipline.",
    deliverable: "CURATED 10-PLATE FOLIO",
    icon: "film"
  }
];

function DisciplineIcon({ icon }: { icon: StudioDiscipline["icon"] }) {
  switch (icon) {
    case "camera":
      return <Camera className="h-4 w-4 text-accent" aria-hidden="true" />;
    case "compass":
      return <Compass className="h-4 w-4 text-accent" aria-hidden="true" />;
    case "film":
      return <Film className="h-4 w-4 text-accent" aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />;
  }
}

export function ServicesSection() {
  return (
    <section
      id="services"
      aria-label="Studio disciplines and services"
      className="border-t border-hairline bg-surface/40"
    >
      <div className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
        <div className="grid grid-cols-1 gap-6 border-b border-hairline pb-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
              03 / STUDIO DISCIPLINES
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-editorial text-ink sm:text-5xl">
              Crafted with Architectural Discipline
            </h2>
          </div>
          <p className="max-w-measure text-sm leading-relaxed text-muted lg:col-span-5">
            Every commission is photographed, color-graded, and published directly
            into our live archive so clients and guests experience the story as it
            unfolds.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {DISCIPLINES.map((item) => (
            <article
              key={item.index}
              className="group flex flex-col justify-between rounded-lg border border-hairline bg-surface p-6 transition-colors duration-200 hover:border-accent/50 hover:bg-surface-hover"
            >
              <div>
                <div className="flex items-center justify-between border-b border-hairline pb-4">
                  <span className="font-mono text-xs tabular-nums tracking-[0.16em] text-accent">
                    {item.index}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      {item.tag}
                    </span>
                    <DisciplineIcon icon={item.icon} />
                  </div>
                </div>

                <h3 className="mt-5 font-display text-xl font-medium tracking-editorial text-ink">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {item.description}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                <span>{item.deliverable}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 text-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
