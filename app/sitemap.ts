import type { MetadataRoute } from "next";
import { getAdminDb } from "@/lib/firebase/admin";

export const dynamic = "force-dynamic";

function slugify(title: string): string {
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "event";
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const baseUrl = siteUrl.replace(/\/+$/, "");
  const events = await getAdminDb()
    .collection("events")
    .where("status", "==", "published")
    .limit(1000)
    .get();

  return [
    { url: baseUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/portfolio`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/calendar`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/faq`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.6 },
    ...events.docs.map((event) => {
      const data = event.data();
      const updatedAt = data.updatedAt?.toDate?.();
      return {
        url: `${baseUrl}/events/${slugify(typeof data.title === "string" ? data.title : "event")}--${event.id}`,
        lastModified: updatedAt instanceof Date ? updatedAt : undefined,
        changeFrequency: "monthly" as const,
        priority: 0.7
      };
    })
  ];
}
