import { FieldValue, Timestamp } from "firebase-admin/firestore";
import type { DocumentData } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api/errors";
import { enforceRateLimit } from "@/lib/api/rate-limit";
import { requireAdminSession } from "@/lib/auth/admin-session";
import { deleteR2Object } from "@/lib/cloudflare/r2";
import { getAdminDb } from "@/lib/firebase/admin";
import type { EventRecord } from "@/types/content";

export const runtime = "nodejs";

function toIsoDate(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  return typeof value === "string" ? value : "";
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

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const snapshot = await getAdminDb().collection("events").doc(id).get();
    if (!snapshot.exists) return NextResponse.json({ error: "Event not found." }, { status: 404 });
    return NextResponse.json({ event: serializeEvent(snapshot.id, snapshot.data() ?? {}) });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const identity = await requireAdminSession();
    const rateLimitResponse = enforceRateLimit(`event-deletes:${identity.uid}`, 30, 60_000);
    if (rateLimitResponse) return rateLimitResponse;
    const { id } = await context.params;
    const db = getAdminDb();
    const reference = db.collection("events").doc(id);
    const snapshot = await reference.get();
    if (!snapshot.exists) return NextResponse.json({ error: "Event not found." }, { status: 404 });
    const data = snapshot.data() ?? {};
    const photos = Array.isArray(data.photos) ? data.photos : [];
    const objectKeys = [...new Set(
      photos.flatMap((photo: unknown) =>
        typeof photo === "object" &&
        photo !== null &&
        "objectKey" in photo &&
        typeof photo.objectKey === "string" &&
        photo.objectKey.startsWith(`events/${id}/`)
          ? [photo.objectKey]
          : []
      )
    )];
    const removedKeys = new Set<string>();
    const failedKeys: string[] = [];
    for (const objectKey of objectKeys) {
      try {
        await deleteR2Object(objectKey);
        removedKeys.add(objectKey);
      } catch (error) {
        console.error(`Could not delete R2 object "${objectKey}".`, error);
        failedKeys.push(objectKey);
      }
    }

    if (failedKeys.length > 0) {
      const remainingPhotos = photos.filter(
        (photo: unknown) =>
          typeof photo === "object" &&
          photo !== null &&
          "objectKey" in photo &&
          typeof photo.objectKey === "string" &&
          !removedKeys.has(photo.objectKey)
      );
      await reference.update({
        status: "archived",
        photos: remainingPhotos,
        coverPhoto: "",
        coverPhotoObjectKey: "",
        isFeaturedInHero: false,
        updatedAt: FieldValue.serverTimestamp()
      });
      return NextResponse.json(
        { error: "Some photographs could not be deleted. The event was archived and its remaining media metadata was retained." },
        { status: 502 }
      );
    }
    await reference.delete();
    try {
      await db.collection("adminActivity").add({
        adminUid: identity.uid,
        action: "delete",
        collection: "events",
        entityId: id,
        createdAt: FieldValue.serverTimestamp()
      });
    } catch (error) {
      console.error("The event was deleted, but its admin activity could not be recorded.", error);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
