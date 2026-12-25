import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorResponse, readJsonBody } from "@/lib/api/errors";
import { enforceRateLimit } from "@/lib/api/rate-limit";
import { requireAdminSession } from "@/lib/auth/admin-session";
import { getAdminDb } from "@/lib/firebase/admin";

export const runtime = "nodejs";

function serializeTimestamp(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === "string") return value;
  return "";
}

export async function GET() {
  try {
    await requireAdminSession();
    const snapshot = await getAdminDb()
      .collection("contactInquiries")
      .orderBy("createdAt", "desc")
      .limit(200)
      .get();

    const items = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: typeof data.name === "string" ? data.name : "",
        phone: typeof data.phone === "string" ? data.phone : "",
        email: typeof data.email === "string" ? data.email : "",
        eventType: typeof data.eventType === "string" ? data.eventType : "",
        eventDate: typeof data.eventDate === "string" ? data.eventDate : "",
        eventLocation: typeof data.eventLocation === "string" ? data.eventLocation : "",
        interestedPackage: typeof data.interestedPackage === "string" ? data.interestedPackage : "",
        message: typeof data.message === "string" ? data.message : "",
        status: typeof data.status === "string" ? data.status : "new",
        createdAt: serializeTimestamp(data.createdAt)
      };
    });

    return NextResponse.json({ items });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const identity = await requireAdminSession();
    const rateLimitResponse = enforceRateLimit(`enquiries-update:${identity.uid}`, 60, 60_000);
    if (rateLimitResponse) return rateLimitResponse;

    const body = z.object({
      id: z.string().regex(/^[A-Za-z0-9_-]{1,120}$/),
      status: z.enum(["new", "contacted", "booked", "archived"])
    }).parse(await readJsonBody(request));

    const db = getAdminDb();
    await db.collection("contactInquiries").doc(body.id).set(
      {
        status: body.status,
        updatedAt: FieldValue.serverTimestamp()
      },
      { merge: true }
    );
    await db.collection("adminActivity").add({
      adminUid: identity.uid,
      action: "update",
      collection: "contactInquiries",
      entityId: body.id,
      createdAt: FieldValue.serverTimestamp()
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const identity = await requireAdminSession();
    const rateLimitResponse = enforceRateLimit(`enquiries-delete:${identity.uid}`, 30, 60_000);
    if (rateLimitResponse) return rateLimitResponse;

    const body = z.object({
      id: z.string().regex(/^[A-Za-z0-9_-]{1,120}$/)
    }).parse(await readJsonBody(request));

    const db = getAdminDb();
    await db.collection("contactInquiries").doc(body.id).delete();
    await db.collection("adminActivity").add({
      adminUid: identity.uid,
      action: "delete",
      collection: "contactInquiries",
      entityId: body.id,
      createdAt: FieldValue.serverTimestamp()
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
