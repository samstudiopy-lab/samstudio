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
  PackageRecord,
  ServiceRecord,
  SiteSettingsRecord,
  TestimonialRecord
} from "@/types/content";

export type SyncStatus = "syncing" | "live" | "offline" | "error";

export const defaultSiteSettings: SiteSettingsRecord = {
  id: "public",
  studioName: "Sam Studio",
  heroHeadline: "Every moment,\nremembered.",
  introduction: "Every frame tells a story. Discover the celebrations, emotions and memories captured by Sam Studio.",
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  googleMapsUrl: "",
  instagramUrl: "https://www.instagram.com/samstudio.official/",
  defaultHeroImage: ""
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
  if (!Array.isArray(rawPhotos) || rawPhotos.length < 1 || rawPhotos.length > 10) return null;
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
    description: readString(value, "description"),
    eventDate,
    eventTime: readString(value, "eventTime"),
    location: readString(value, "location"),
    categoryId: readString(value, "categoryId"),
    photos: validPhotos,
    coverPhoto: cover.url,
    coverPhotoObjectKey: cover.objectKey,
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
    phone: readString(value, "phone"),
    whatsapp: readString(value, "whatsapp"),
    email: readString(value, "email"),
    address: readString(value, "address"),
    googleMapsUrl: readString(value, "googleMapsUrl"),
    instagramUrl: readString(value, "instagramUrl") || defaultSiteSettings.instagramUrl,
    defaultHeroImage: readString(value, "defaultHeroImage")
  };
}

export function usePublicStudio() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [packages, setPackages] = useState<PackageRecord[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRecord[]>([]);
  const [settings, setSettings] = useState(defaultSiteSettings);
  const [status, setStatus] = useState<SyncStatus>("syncing");
  const [connectionError, setConnectionError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const unsubscribeFunctions: Array<() => void> = [];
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

  return { events, categories, services, packages, testimonials, settings, status, connectionError };
}
