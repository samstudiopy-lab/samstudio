import { Timestamp } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import type { DocumentData } from "firebase-admin/firestore";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { photoAssetSchema } from "@/lib/validations/content";
import type { CategoryRecord, EventRecord, FilmRecord, PackageRecord, SiteSettingsRecord, TestimonialRecord } from "@/types/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function toIsoDate(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return value;
  return "";
}

function serializePublishedEvent(id: string, data: DocumentData): EventRecord | null {
  if (data.status !== "published") return null;
  const rawPhotos = Array.isArray(data.photos) ? data.photos : [];
  const validPhotos = rawPhotos
    .map((photo) => photoAssetSchema.safeParse(photo))
    .flatMap((result) => (result.success ? [result.data] : []));
  if (validPhotos.length === 0) return null;

  const coverPhotoObjectKey = typeof data.coverPhotoObjectKey === "string" ? data.coverPhotoObjectKey : "";
  const cover = validPhotos.find((photo) => photo.objectKey === coverPhotoObjectKey) ?? validPhotos[0];
  const createdAt = toIsoDate(data.createdAt);

  return {
    id,
    title: typeof data.title === "string" ? data.title : "",
    coupleNames: typeof data.coupleNames === "string" ? data.coupleNames : "",
    description: typeof data.description === "string" ? data.description : "",
    eventDate: typeof data.eventDate === "string" ? data.eventDate : "",
    eventTime: typeof data.eventTime === "string" ? data.eventTime : "",
    location: typeof data.location === "string" ? data.location : "",
    categoryId: typeof data.categoryId === "string" ? data.categoryId : "",
    photos: validPhotos,
    coverPhoto: cover.url,
    coverPhotoObjectKey: cover.objectKey,
    videoUrl: typeof data.videoUrl === "string" ? data.videoUrl : "",
    isFeaturedInHero: data.isFeaturedInHero === true,
    status: "published",
    createdAt,
    updatedAt: toIsoDate(data.updatedAt) || createdAt,
    publishedAt: data.publishedAt ? toIsoDate(data.publishedAt) : null,
    createdBy: typeof data.createdBy === "string" ? data.createdBy : ""
  };
}

export async function GET() {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json({ events: [], categories: [] }, { status: 200 });
  }

  try {
    const db = getAdminDb();
    const [eventsSnapshot, categoriesSnapshot, filmsSnapshot, packagesSnapshot, testimonialsSnapshot, settingsSnapshot] = await Promise.all([
      db.collection("events").where("status", "==", "published").get(),
      db.collection("categories").where("isPublished", "==", true).get(),
      db.collection("films").where("isPublished", "==", true).get(),
      db.collection("packages").where("isPublished", "==", true).get(),
      db.collection("testimonials").where("isPublished", "==", true).get(),
      db.collection("siteSettings").doc("public").get()
    ]);

    const events = eventsSnapshot.docs
      .flatMap((doc) => {
        const parsed = serializePublishedEvent(doc.id, doc.data());
        return parsed ? [parsed] : [];
      })
      .sort(
        (left, right) =>
          right.eventDate.localeCompare(left.eventDate) ||
          Date.parse(right.createdAt) - Date.parse(left.createdAt)
      );

    const categories: CategoryRecord[] = categoriesSnapshot.docs
      .flatMap((doc) => {
        const data = doc.data();
        if (typeof data.name !== "string" || typeof data.slug !== "string") return [];
        return [{
          id: doc.id,
          name: data.name,
          slug: data.slug,
          sortOrder: typeof data.sortOrder === "number" ? data.sortOrder : 0,
          isPublished: data.isPublished === true
        }];
      })
      .sort((left, right) => left.sortOrder - right.sortOrder);

    const settingsData = settingsSnapshot.data();
    const settings: Partial<SiteSettingsRecord> | null = settingsSnapshot.exists && settingsData
      ? {
          id: "public",
          studioName: typeof settingsData.studioName === "string" ? settingsData.studioName : undefined,
          heroHeadline: typeof settingsData.heroHeadline === "string" ? settingsData.heroHeadline : undefined,
          introduction: typeof settingsData.introduction === "string" ? settingsData.introduction : undefined,
          phone: typeof settingsData.phone === "string" ? settingsData.phone : undefined,
          whatsapp: typeof settingsData.whatsapp === "string" ? settingsData.whatsapp : undefined,
          email: typeof settingsData.email === "string" ? settingsData.email : undefined,
          address: typeof settingsData.address === "string" ? settingsData.address : undefined,
          googleMapsUrl: typeof settingsData.googleMapsUrl === "string" ? settingsData.googleMapsUrl : undefined,
          instagramUrl: typeof settingsData.instagramUrl === "string" ? settingsData.instagramUrl : undefined,
          youtubeUrl: typeof settingsData.youtubeUrl === "string" ? settingsData.youtubeUrl : undefined,
          defaultHeroImage: typeof settingsData.defaultHeroImage === "string" ? settingsData.defaultHeroImage : undefined,
          heroBanners: Array.isArray(settingsData.heroBanners)
            ? settingsData.heroBanners.filter((url): url is string => typeof url === "string" && url.length > 0)
            : undefined,
          portfolioHeroImages: Array.isArray(settingsData.portfolioHeroImages)
            ? settingsData.portfolioHeroImages.filter((url): url is string => typeof url === "string" && url.length > 0)
            : undefined
        }
      : null;

    const films: FilmRecord[] = filmsSnapshot.docs
      .flatMap((doc) => {
        const data = doc.data();
        if (typeof data.title !== "string") return [];
        return [{
          id: doc.id,
          title: data.title,
          coupleNames: typeof data.coupleNames === "string" ? data.coupleNames : "",
          category: typeof data.category === "string" && data.category ? data.category : "Wedding Film",
          youtubeUrl: typeof data.youtubeUrl === "string" ? data.youtubeUrl : "",
          thumbnailUrl: typeof data.thumbnailUrl === "string" ? data.thumbnailUrl : "",
          duration: typeof data.duration === "string" ? data.duration : "",
          sortOrder: typeof data.sortOrder === "number" ? data.sortOrder : 0,
          isPublished: data.isPublished === true
        }];
      })
      .sort((left, right) => left.sortOrder - right.sortOrder);

    const packages: PackageRecord[] = packagesSnapshot.docs
      .flatMap((doc) => {
        const data = doc.data();
        if (typeof data.title !== "string") return [];
        return [{
          id: doc.id,
          title: data.title,
          description: typeof data.description === "string" ? data.description : "",
          price: typeof data.price === "string" ? data.price : "",
          coverImage: typeof data.coverImage === "string" ? data.coverImage : "",
          includedServices: Array.isArray(data.includedServices)
            ? data.includedServices.filter((s): s is string => typeof s === "string")
            : [],
          sortOrder: typeof data.sortOrder === "number" ? data.sortOrder : 0,
          isPublished: data.isPublished === true
        }];
      })
      .sort((left, right) => left.sortOrder - right.sortOrder);

    const testimonials: TestimonialRecord[] = testimonialsSnapshot.docs
      .flatMap((doc) => {
        const data = doc.data();
        if (typeof data.clientName !== "string" || typeof data.quote !== "string") return [];
        return [{
          id: doc.id,
          clientName: data.clientName,
          quote: data.quote,
          eventType: typeof data.eventType === "string" ? data.eventType : "",
          rating: typeof data.rating === "number" ? data.rating : 5,
          photoUrl: typeof data.photoUrl === "string" ? data.photoUrl : "",
          videoUrl: typeof data.videoUrl === "string" ? data.videoUrl : "",
          sortOrder: typeof data.sortOrder === "number" ? data.sortOrder : 0,
          isPublished: data.isPublished === true
        }];
      })
      .sort((left, right) => left.sortOrder - right.sortOrder);

    return NextResponse.json({ events, categories, films, packages, testimonials, settings });
  } catch (error) {
    console.error("Could not load public studio events:", error);
    return NextResponse.json({ events: [], categories: [] }, { status: 500 });
  }
}
