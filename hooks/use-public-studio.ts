"use client";

import {
  collection,
  doc,
  onSnapshot,
  query,
  Timestamp,
  where
} from "firebase/firestore";
import { FirebaseError } from "firebase/app";
import { useEffect, useState } from "react";
import { getFirebaseClient, getFirebaseClientStatus } from "@/lib/firebase/client";
import { photoAssetSchema } from "@/lib/validations/content";
import type {
  CategoryRecord,
  EventRecord,
  FaqRecord,
  FilmRecord,
  PackageRecord,
  ServiceRecord,
  SiteSettingsRecord,
  TestimonialRecord
} from "@/types/content";

export type SyncStatus = "syncing" | "live" | "offline" | "error";

export const defaultSiteSettings: SiteSettingsRecord = {
  id: "public",
  studioName: "SAM STUDIO",
  heroHeadline: "WE DON'T JUST CAPTURE MOMENTS.\nWE PRESERVE FOREVER.",
  introduction: "Every love story deserves to be remembered beautifully. We transform your precious moments into timeless visual stories.",
  phone: "+91 89035 25632",
  whatsapp: "+918903525632",
  email: "",
  address: "",
  googleMapsUrl: "",
  instagramUrl: "https://www.instagram.com/samstudio.official/",
  youtubeUrl: "",
  defaultHeroImage: "",
  heroBanners: [],
  portfolioHeroImages: [],
  statWeddings: "",
  statCouples: "",
  statYears: "",
  statFilms: ""
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(record: Record<string, unknown>, key: string, fallback = ""): string {
  return typeof record[key] === "string" ? record[key] : fallback;
}

export function parsePublishedEvent(id: string, value: unknown): EventRecord | null {
  if (!isRecord(value) || value.status !== "published") return null;
  const rawPhotos = value.photos;
  if (!Array.isArray(rawPhotos) || rawPhotos.length < 1) return null;
  const photos = rawPhotos.map((photo) => photoAssetSchema.safeParse(photo));
  if (photos.some((photo) => !photo.success)) return null;
  const createdAt = value.createdAt instanceof Timestamp
    ? value.createdAt.toDate().toISOString()
    : null;
  const eventDate = readString(value, "eventDate");
  if (!createdAt || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) return null;
  const parsedDate = new Date(`${eventDate}T00:00:00.000Z`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== eventDate) return null;
  const validPhotos = photos.flatMap((photo) => photo.success ? [photo.data] : []);
  const coverPhotoObjectKey = readString(value, "coverPhotoObjectKey");
  const cover = validPhotos.find((photo) => photo.objectKey === coverPhotoObjectKey) ?? validPhotos[0];
  if (!cover) return null;
  return {
    id,
    title: readString(value, "title"),
    coupleNames: readString(value, "coupleNames"),
    description: readString(value, "description"),
    eventDate,
    eventTime: readString(value, "eventTime"),
    location: readString(value, "location"),
    categoryId: readString(value, "categoryId"),
    photos: validPhotos,
    coverPhoto: cover.url,
    coverPhotoObjectKey: cover.objectKey,
    videoUrl: readString(value, "videoUrl"),
    isFeaturedInHero: value.isFeaturedInHero === true,
    status: "published",
    createdAt,
    updatedAt: value.updatedAt instanceof Timestamp ? value.updatedAt.toDate().toISOString() : createdAt,
    publishedAt: value.publishedAt instanceof Timestamp ? value.publishedAt.toDate().toISOString() : null,
    createdBy: readString(value, "createdBy")
  };
}

function parseCategory(id: string, value: unknown): CategoryRecord | null {
  if (!isRecord(value) || typeof value.name !== "string" || typeof value.slug !== "string") return null;
  return {
    id,
    name: value.name,
    slug: value.slug,
    sortOrder: typeof value.sortOrder === "number" ? value.sortOrder : 0,
    isPublished: value.isPublished === true
  };
}

function parseService(id: string, value: unknown): ServiceRecord | null {
  if (!isRecord(value) || typeof value.title !== "string") return null;
  return {
    id,
    title: value.title,
    description: readString(value, "description"),
    coverImage: readString(value, "coverImage"),
    sortOrder: typeof value.sortOrder === "number" ? value.sortOrder : 0,
    isPublished: value.isPublished === true
  };
}

function parsePackage(id: string, value: unknown): PackageRecord | null {
  if (!isRecord(value) || typeof value.title !== "string") return null;
  return {
    id,
    title: value.title,
    description: readString(value, "description"),
    price: readString(value, "price"),
    coverImage: readString(value, "coverImage"),
    includedServices: Array.isArray(value.includedServices)
      ? value.includedServices.filter((service): service is string => typeof service === "string")
      : [],
    sortOrder: typeof value.sortOrder === "number" ? value.sortOrder : 0,
    isPublished: value.isPublished === true
  };
}

function parseTestimonial(id: string, value: unknown): TestimonialRecord | null {
  if (
    !isRecord(value) ||
    typeof value.clientName !== "string" ||
    typeof value.quote !== "string" ||
    typeof value.rating !== "number" ||
    !Number.isInteger(value.rating) ||
    value.rating < 1 ||
    value.rating > 5
  ) return null;
  return {
    id,
    clientName: value.clientName,
    quote: value.quote,
    eventType: readString(value, "eventType"),
    rating: value.rating,
    photoUrl: readString(value, "photoUrl"),
    videoUrl: readString(value, "videoUrl"),
    sortOrder: typeof value.sortOrder === "number" ? value.sortOrder : 0,
    isPublished: value.isPublished === true
  };
}

function parseFilm(id: string, value: unknown): FilmRecord | null {
  if (!isRecord(value) || typeof value.title !== "string") return null;
  return {
    id,
    title: value.title,
    coupleNames: readString(value, "coupleNames"),
    category: readString(value, "category", "Wedding Film"),
    youtubeUrl: readString(value, "youtubeUrl"),
    thumbnailUrl: readString(value, "thumbnailUrl"),
    duration: readString(value, "duration"),
    sortOrder: typeof value.sortOrder === "number" ? value.sortOrder : 0,
    isPublished: value.isPublished === true
  };
}

function parseFaq(id: string, value: unknown): FaqRecord | null {
  if (!isRecord(value) || typeof value.question !== "string" || typeof value.answer !== "string") return null;
  return {
    id,
    question: value.question,
    answer: value.answer,
    sortOrder: typeof value.sortOrder === "number" ? value.sortOrder : 0,
    isPublished: value.isPublished === true
  };
}

function parseSettings(value: unknown): SiteSettingsRecord {
  if (!isRecord(value)) return defaultSiteSettings;
  return {
    id: "public",
    studioName: readString(value, "studioName", defaultSiteSettings.studioName),
    heroHeadline: readString(value, "heroHeadline", defaultSiteSettings.heroHeadline),
    introduction: readString(value, "introduction", defaultSiteSettings.introduction),
    phone: readString(value, "phone") || defaultSiteSettings.phone,
    whatsapp: readString(value, "whatsapp") || defaultSiteSettings.whatsapp,
    email: readString(value, "email"),
    address: readString(value, "address"),
    googleMapsUrl: readString(value, "googleMapsUrl"),
    instagramUrl: readString(value, "instagramUrl") || defaultSiteSettings.instagramUrl,
    youtubeUrl: readString(value, "youtubeUrl"),
    defaultHeroImage: readString(value, "defaultHeroImage"),
    heroBanners: Array.isArray(value.heroBanners)
      ? value.heroBanners.filter((url): url is string => typeof url === "string" && url.length > 0)
      : [],
    portfolioHeroImages: Array.isArray(value.portfolioHeroImages)
      ? value.portfolioHeroImages.filter((url): url is string => typeof url === "string" && url.length > 0)
      : [],
    statWeddings: readString(value, "statWeddings"),
    statCouples: readString(value, "statCouples"),
    statYears: readString(value, "statYears"),
    statFilms: readString(value, "statFilms")
  };
}

export function usePublicStudio() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [packages, setPackages] = useState<PackageRecord[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRecord[]>([]);
  const [films, setFilms] = useState<FilmRecord[]>([]);
  const [faqs, setFaqs] = useState<FaqRecord[]>([]);
  const [settings, setSettings] = useState(defaultSiteSettings);
  const [status, setStatus] = useState<SyncStatus>("syncing");
  const [connectionError, setConnectionError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const unsubscribeFunctions: Array<() => void> = [];

    void fetch("/api/public/events")
      .then(async (response) => {
        if (!response.ok) return;
        const payload = (await response.json()) as {
          events?: EventRecord[];
          categories?: CategoryRecord[];
          films?: FilmRecord[];
          packages?: PackageRecord[];
          testimonials?: TestimonialRecord[];
          settings?: Partial<SiteSettingsRecord> | null;
        };
        if (cancelled) return;
        if (Array.isArray(payload.events) && payload.events.length > 0) {
          setEvents((current) => (current.length > 0 ? current : payload.events!));
          setStatus((current) => (current === "syncing" ? "live" : current));
        }
        if (Array.isArray(payload.categories) && payload.categories.length > 0) {
          setCategories((current) => (current.length > 0 ? current : payload.categories!));
        }
        if (Array.isArray(payload.films) && payload.films.length > 0) {
          setFilms((current) => (current.length > 0 ? current : payload.films!));
        }
        if (Array.isArray(payload.packages) && payload.packages.length > 0) {
          setPackages((current) => (current.length > 0 ? current : payload.packages!));
        }
        if (Array.isArray(payload.testimonials) && payload.testimonials.length > 0) {
          setTestimonials((current) => (current.length > 0 ? current : payload.testimonials!));
        }
        if (payload.settings) {
          const fallbackSettings = payload.settings;
          setSettings((current) => ({
            ...current,
            ...(fallbackSettings.studioName ? { studioName: fallbackSettings.studioName } : {}),
            ...(fallbackSettings.heroHeadline ? { heroHeadline: fallbackSettings.heroHeadline } : {}),
            ...(fallbackSettings.introduction ? { introduction: fallbackSettings.introduction } : {}),
            ...(fallbackSettings.phone ? { phone: fallbackSettings.phone } : {}),
            ...(fallbackSettings.whatsapp ? { whatsapp: fallbackSettings.whatsapp } : {}),
            ...(fallbackSettings.instagramUrl ? { instagramUrl: fallbackSettings.instagramUrl } : {}),
            ...(fallbackSettings.defaultHeroImage ? { defaultHeroImage: fallbackSettings.defaultHeroImage } : {}),
            ...(Array.isArray(fallbackSettings.heroBanners) && current.heroBanners.length === 0
              ? { heroBanners: fallbackSettings.heroBanners }
              : {}),
            ...(Array.isArray(fallbackSettings.portfolioHeroImages) && current.portfolioHeroImages.length === 0
              ? { portfolioHeroImages: fallbackSettings.portfolioHeroImages }
              : {})
          }));
        }
      })
      .catch(() => {
        // Ignore fallback fetch errors; Firestore onSnapshot handles live status.
      });

    void Promise.resolve().then(() => {
      if (cancelled) return;
      const configStatus = getFirebaseClientStatus();
      if (configStatus !== "configured") {
        setStatus("error");
        setConnectionError(configStatus === "incomplete"
          ? "The live archive is unavailable because its Firebase configuration is incomplete."
          : "The live archive is not connected yet. Firebase configuration is required.");
        return;
      }

      try {
        const firebase = getFirebaseClient();
        if (!firebase) throw new Error("Firebase client configuration is not available.");
        let hasSyncError = false;
        const connected = (fromCache: boolean) => {
          if (!cancelled && !hasSyncError) setStatus(fromCache ? "syncing" : "live");
        };
        const failed = (error: Error) => {
          hasSyncError = true;
          console.error("Could not sync public Sam Studio content.", error);
          if (!cancelled) {
            setStatus(error instanceof FirebaseError && error.code === "unavailable" ? "offline" : "error");
            setConnectionError("The live archive could not sync. Please try again later.");
          }
        };

        unsubscribeFunctions.push(onSnapshot(
          query(
            collection(firebase.db, "events"),
            where("status", "==", "published")
          ),
          { includeMetadataChanges: true },
          (snapshot) => {
            const publishedEvents = snapshot.docs.flatMap((document) => {
              const event = parsePublishedEvent(document.id, document.data());
              if (!event) {
                console.error(`Invalid published event "${document.id}" was skipped.`);
                return [];
              }
              return [event];
            }).sort((left, right) =>
              right.eventDate.localeCompare(left.eventDate) ||
              Date.parse(right.createdAt) - Date.parse(left.createdAt)
            );
            if (!cancelled) {
              setEvents(publishedEvents);
              connected(snapshot.metadata.fromCache);
              if (!hasSyncError) {
                if (publishedEvents.length === snapshot.size) setConnectionError("");
                else setConnectionError("One or more published stories have invalid data and were skipped.");
              }
            }
          },
          failed
        ));

        unsubscribeFunctions.push(onSnapshot(
          query(
            collection(firebase.db, "categories"),
            where("isPublished", "==", true)
          ),
          { includeMetadataChanges: true },
          (snapshot) => {
            const items = snapshot.docs.flatMap((document) => {
              const category = parseCategory(document.id, document.data());
              return category ? [category] : [];
            }).sort((left, right) => left.sortOrder - right.sortOrder);
            if (!cancelled) {
              setCategories(items);
            }
          },
          failed
        ));

        unsubscribeFunctions.push(onSnapshot(
          query(
            collection(firebase.db, "services"),
            where("isPublished", "==", true)
          ),
          { includeMetadataChanges: true },
          (snapshot) => {
            const items = snapshot.docs.flatMap((document) => {
              const service = parseService(document.id, document.data());
              return service ? [service] : [];
            }).sort((left, right) => left.sortOrder - right.sortOrder);
            if (!cancelled) {
              setServices(items);
            }
          },
          failed
        ));

        unsubscribeFunctions.push(onSnapshot(
          query(
            collection(firebase.db, "packages"),
            where("isPublished", "==", true)
          ),
          { includeMetadataChanges: true },
          (snapshot) => {
            const items = snapshot.docs.flatMap((document) => {
              const packageRecord = parsePackage(document.id, document.data());
              return packageRecord ? [packageRecord] : [];
            }).sort((left, right) => left.sortOrder - right.sortOrder);
            if (!cancelled) {
              setPackages(items);
            }
          },
          failed
        ));

        unsubscribeFunctions.push(onSnapshot(
          query(
            collection(firebase.db, "testimonials"),
            where("isPublished", "==", true)
          ),
          { includeMetadataChanges: true },
          (snapshot) => {
            const items = snapshot.docs.flatMap((document) => {
              const testimonial = parseTestimonial(document.id, document.data());
              return testimonial ? [testimonial] : [];
            }).sort((left, right) => left.sortOrder - right.sortOrder);
            if (!cancelled) setTestimonials(items);
          },
          failed
        ));

        unsubscribeFunctions.push(onSnapshot(
          query(
            collection(firebase.db, "films"),
            where("isPublished", "==", true)
          ),
          { includeMetadataChanges: true },
          (snapshot) => {
            const items = snapshot.docs.flatMap((document) => {
              const film = parseFilm(document.id, document.data());
              return film ? [film] : [];
            }).sort((left, right) => left.sortOrder - right.sortOrder);
            if (!cancelled) setFilms(items);
          },
          failed
        ));

        unsubscribeFunctions.push(onSnapshot(
          query(
            collection(firebase.db, "faqs"),
            where("isPublished", "==", true)
          ),
          { includeMetadataChanges: true },
          (snapshot) => {
            const items = snapshot.docs.flatMap((document) => {
              const faq = parseFaq(document.id, document.data());
              return faq ? [faq] : [];
            }).sort((left, right) => left.sortOrder - right.sortOrder);
            if (!cancelled) setFaqs(items);
          },
          failed
        ));

        unsubscribeFunctions.push(onSnapshot(
          doc(firebase.db, "siteSettings", "public"),
          { includeMetadataChanges: true },
          (snapshot) => {
            if (!cancelled) {
              setSettings(snapshot.exists() ? parseSettings(snapshot.data()) : defaultSiteSettings);
            }
          },
          failed
        ));
      } catch (error) {
        console.error("Could not initialize public Firebase listeners.", error);
        if (!cancelled) {
          setStatus("error");
          setConnectionError("The live archive could not be initialized. Check the Firebase configuration.");
        }
      }
    });

    return () => {
      cancelled = true;
      unsubscribeFunctions.forEach((unsubscribe) => unsubscribe());
    };
  }, []);

  return {
    events,
    categories,
    services,
    packages,
    testimonials,
    films,
    faqs,
    settings,
    status,
    connectionError
  };
}
