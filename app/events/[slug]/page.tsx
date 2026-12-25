import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventGalleryPage } from "@/components/public/event-gallery-page";

interface EventRouteProps {
  params: Promise<{ slug: string }>;
}

function getEventId(slug: string): string | null {
  const delimiter = slug.lastIndexOf("--");
  if (delimiter < 1) return null;
  const id = slug.slice(delimiter + 2);
  return /^[A-Za-z0-9_-]{1,120}$/.test(id) ? id : null;
}

export async function generateMetadata({ params }: EventRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const delimiter = slug.lastIndexOf("--");
  const title = delimiter > 0
    ? slug.slice(0, delimiter).replace(/-/g, " ")
    : "Event story";
  return {
    title: `${title.replace(/\b\w/g, (letter) => letter.toUpperCase())} — Sam Studio`,
    description: `Photographs and moments from ${title}, captured by Sam Studio.`,
    openGraph: {
      title: `${title.replace(/\b\w/g, (letter) => letter.toUpperCase())} — Sam Studio`,
      description: `Photographs and moments from ${title}, captured by Sam Studio.`,
      type: "article"
    },
    twitter: { card: "summary_large_image" }
  };
}

export default async function PublicEventPage({ params }: EventRouteProps) {
  const { slug } = await params;
  const eventId = getEventId(slug);
  if (!eventId) notFound();
  return <EventGalleryPage key={eventId} eventId={eventId} />;
}
