import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorResponse, readJsonBody } from "@/lib/api/errors";
import { enforceRateLimit } from "@/lib/api/rate-limit";
import { requireAdminSession } from "@/lib/auth/admin-session";
import { getAdminDb } from "@/lib/firebase/admin";

export const runtime = "nodejs";

const portfolioHeroSchema = z.object({
  portfolioHeroImages: z.array(z.string().url())
});

export async function GET() {
  try {
    await requireAdminSession();
    const doc = await getAdminDb().collection("siteSettings").doc("public").get();
    const data = doc.data();
    const portfolioHeroImages = Array.isArray(data?.portfolioHeroImages)
      ? data.portfolioHeroImages.filter((url): url is string => typeof url === "string" && url.length > 0)
      : [];
    return NextResponse.json({ portfolioHeroImages });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const identity = await requireAdminSession();
    const rateLimitResponse = enforceRateLimit(`portfolio-hero:${identity.uid}`, 60, 60_000);
    if (rateLimitResponse) return rateLimitResponse;

    const { portfolioHeroImages } = portfolioHeroSchema.parse(await readJsonBody(request));
    const db = getAdminDb();
    await db.collection("siteSettings").doc("public").set(
      {
        portfolioHeroImages,
        updatedAt: FieldValue.serverTimestamp()
      },
      { merge: true }
    );
    await db.collection("adminActivity").add({
      adminUid: identity.uid,
      action: "update",
      collection: "siteSettings",
      entityId: "public",
      createdAt: FieldValue.serverTimestamp()
    });
    return NextResponse.json({ portfolioHeroImages });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
