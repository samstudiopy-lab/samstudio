import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import type { DocumentData } from "firebase-admin/firestore";
import { apiErrorResponse, readJsonBody } from "@/lib/api/errors";
import { enforceRateLimit } from "@/lib/api/rate-limit";
import { requireAdminSession } from "@/lib/auth/admin-session";
import { isR2PublicUrlForObject } from "@/lib/cloudflare/r2";
import { getAdminDb } from "@/lib/firebase/admin";
import { eventFormSchema } from "@/lib/validations/content";
import type { EventRecord } from "@/types/content";

export const runtime = "nodejs";

function toIsoDate(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return value;
  return "";
}

function serializeEvent(id: string, data: DocumentData): EventRecord {
  return {
    id,
    title: typeof data.title === "string" ? data.title : "",
    description: typeof data.description === "string" ? data.description : "",
    eventDate: typeof data.eventDate === "string" ? data.eventDate : "",
    eventTime: typeof data.eventTime === "string" ? data.eventTime : "",
    location: typeof data.location === "string" ? data.location : "",
    categoryId: typeof data.categoryId === "string" ? data.categoryId : "",
    photos: Array.isArray(data.photos) ? data.photos : [],
    coverPhoto: typeof data.coverPhoto === "string" ? data.coverPhoto : "",
    coverPhotoObjectKey: typeof data.coverPhotoObjectKey === "string" ? data.coverPhotoObjectKey : "",
    isFeaturedInHero: data.isFeaturedInHero === true,
    status: data.status === "published" || data.status === "archived" ? data.status : "draft",
    createdAt: toIsoDate(data.createdAt),
    updatedAt: toIsoDate(data.updatedAt),
    publishedAt: data.publishedAt ? toIsoDate(data.publishedAt) : null,
    createdBy: typeof data.createdBy === "string" ? data.createdBy : ""
  };
}

export async function GET() {
  try {
    await requireAdminSession();
    const snapshot = await getAdminDb()
      .collection("events")
      .orderBy("createdAt", "desc")
      .limit(250)
      .get();
    return NextResponse.json({ events: snapshot.docs.map((document) => serializeEvent(document.id, document.data())) });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const identity = await requireAdminSession();
    const rateLimitResponse = enforceRateLimit(`event-saves:${identity.uid}`, 30, 60_000);
    if (rateLimitResponse) return rateLimitResponse;
    const input = eventFormSchema.parse(await readJsonBody(request));
    const db = getAdminDb();
    const events = db.collection("events");
    const reference = input.id ? events.doc(input.id) : events.doc();
    const eventId = reference.id;
    for (const photo of input.photos) {
      if (
        !photo.objectKey.startsWith(`events/${eventId}/`) ||
        !isR2PublicUrlForObject(photo.objectKey, photo.url)
      ) {
        return NextResponse.json({ error: "Every photograph must belong to this event and use its configured R2 public URL." }, { status: 422 });
      }
    }
    const result = await db.runTransaction(async (transaction) => {
      const currentSnapshot = await transaction.get(reference);
      const current = currentSnapshot.data();
      const now = FieldValue.serverTimestamp();
      const coverPhoto = input.photos.find(
        (photo) => photo.objectKey === input.coverPhotoObjectKey
      );
      const eventData = {
        title: input.title,
        description: input.description,
        eventDate: input.eventDate,
        eventTime: input.eventTime,
        location: input.location,
        categoryId: input.categoryId,
        photos: input.photos.map((photo, index) => ({ ...photo, sortOrder: index })),
        coverPhoto: coverPhoto?.url ?? "",
        coverPhotoObjectKey: coverPhoto?.objectKey ?? "",
        isFeaturedInHero: input.isFeaturedInHero,
        status: input.status,
        createdAt: current?.createdAt ?? now,
        updatedAt: now,
        publishedAt: input.status === "published"
          ? current?.publishedAt ?? now
          : null,
        createdBy: current?.createdBy ?? identity.uid
      };

      if (input.isFeaturedInHero) {
        const featuredEvents = await transaction.get(
          events.where("isFeaturedInHero", "==", true)
        );
        for (const featured of featuredEvents.docs) {
          if (featured.id !== reference.id) {
            transaction.update(featured.ref, {
              isFeaturedInHero: false,
              updatedAt: now
            });
          }
        }
      }
      transaction.set(reference, eventData);
      return eventData;
    });
    try {
      await db.collection("adminActivity").add({
        adminUid: identity.uid,
        action: input.status === "published" ? "publish-or-update" : "save",
        collection: "events",
        entityId: eventId,
        createdAt: FieldValue.serverTimestamp()
      });
    } catch (error) {
      console.error("The event was saved, but its admin activity could not be recorded.", error);
    }
    return NextResponse.json({ event: serializeEvent(eventId, result as DocumentData) });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
