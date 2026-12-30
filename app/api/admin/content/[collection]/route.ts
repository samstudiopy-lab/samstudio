import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorResponse, readJsonBody } from "@/lib/api/errors";
import { enforceRateLimit } from "@/lib/api/rate-limit";
import { requireAdminSession } from "@/lib/auth/admin-session";
import { getAdminDb } from "@/lib/firebase/admin";
import {
  categorySchema,
  faqSchema,
  filmSchema,
  packageSchema,
  serviceSchema,
  siteSettingsSchema,
  testimonialSchema
} from "@/lib/validations/content";

export const runtime = "nodejs";

const collectionSchemas = {
  categories: categorySchema,
  services: serviceSchema,
  packages: packageSchema,
  testimonials: testimonialSchema,
  films: filmSchema,
  faqs: faqSchema,
  siteSettings: siteSettingsSchema
} as const;

type ManagedCollection = keyof typeof collectionSchemas;

function isManagedCollection(value: string): value is ManagedCollection {
  return Object.prototype.hasOwnProperty.call(collectionSchemas, value);
}

async function getCollection(name: string) {
  if (!isManagedCollection(name)) {
    return { error: NextResponse.json({ error: "Unknown content collection." }, { status: 404 }) };
  }
  return { collection: getAdminDb().collection(name), name };
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ collection: string }> }
) {
  try {
    await requireAdminSession();
    const { collection: collectionName } = await context.params;
    const result = await getCollection(collectionName);
    if ("error" in result) return result.error;
    if (result.name === "siteSettings") {
      const settings = await result.collection.doc("public").get();
      return NextResponse.json({
        items: settings.exists ? [{ id: settings.id, ...settings.data() }] : []
      });
    }
    const snapshot = await result.collection.orderBy("sortOrder", "asc").limit(200).get();
    return NextResponse.json({
      items: snapshot.docs.map((document) => ({ id: document.id, ...document.data() }))
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ collection: string }> }
) {
  try {
    const identity = await requireAdminSession();
    const rateLimitResponse = enforceRateLimit(`content-saves:${identity.uid}`, 60, 60_000);
    if (rateLimitResponse) return rateLimitResponse;
    const { collection: collectionName } = await context.params;
    if (!isManagedCollection(collectionName)) {
      return NextResponse.json({ error: "Unknown content collection." }, { status: 404 });
    }
    const body = z.record(z.string(), z.unknown()).parse(await readJsonBody(request));
    const id = typeof body.id === "string" ? body.id : undefined;
    const { id: _id, ...rawContent } = body;
    const content = collectionSchemas[collectionName].parse(rawContent);
    const db = getAdminDb();
    const reference = collectionName === "siteSettings"
      ? db.collection(collectionName).doc("public")
      : id
        ? db.collection(collectionName).doc(id)
        : db.collection(collectionName).doc();
    const currentSnapshot = await reference.get();
    const preservedHeroBanners =
      collectionName === "siteSettings" && rawContent.heroBanners === undefined
        ? { heroBanners: currentSnapshot.data()?.heroBanners ?? [] }
        : {};
    const preservedPortfolioHeroImages =
      collectionName === "siteSettings" && rawContent.portfolioHeroImages === undefined
        ? { portfolioHeroImages: currentSnapshot.data()?.portfolioHeroImages ?? [] }
        : {};
    await reference.set({
      ...content,
      ...preservedHeroBanners,
      ...preservedPortfolioHeroImages,
      createdAt: currentSnapshot.data()?.createdAt ?? FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
    await db.collection("adminActivity").add({
      adminUid: identity.uid,
      action: currentSnapshot.exists ? "update" : "create",
      collection: collectionName,
      entityId: reference.id,
      createdAt: FieldValue.serverTimestamp()
    });
    const savedSnapshot = await reference.get();
    return NextResponse.json({
      item: { id: savedSnapshot.id, ...savedSnapshot.data() }
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ collection: string }> }
) {
  try {
    const identity = await requireAdminSession();
    const rateLimitResponse = enforceRateLimit(`content-deletes:${identity.uid}`, 30, 60_000);
    if (rateLimitResponse) return rateLimitResponse;
    const { collection: collectionName } = await context.params;
    if (!isManagedCollection(collectionName)) {
      return NextResponse.json({ error: "Unknown content collection." }, { status: 404 });
    }
    if (collectionName === "siteSettings") {
      return NextResponse.json({ error: "Public site settings cannot be deleted." }, { status: 400 });
    }
    const body = z.object({
      id: z.string().regex(/^[A-Za-z0-9_-]{1,120}$/)
    }).parse(await readJsonBody(request));
    const db = getAdminDb();
    await db.collection(collectionName).doc(body.id).delete();
    await db.collection("adminActivity").add({
      adminUid: identity.uid,
      action: "delete",
      collection: collectionName,
      entityId: body.id,
      createdAt: FieldValue.serverTimestamp()
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
