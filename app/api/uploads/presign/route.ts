import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { apiErrorResponse, readJsonBody } from "@/lib/api/errors";
import { enforceRateLimit } from "@/lib/api/rate-limit";
import { requireAdminSession } from "@/lib/auth/admin-session";
import { createUploadUrl } from "@/lib/cloudflare/r2";
import { presignRequestSchema } from "@/lib/validations/content";

export const runtime = "nodejs";

const fileExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
};

export async function POST(request: Request) {
  try {
    const identity = await requireAdminSession();
    const rateLimitResponse = enforceRateLimit(`uploads:${identity.uid}`, 60, 60_000);
    if (rateLimitResponse) return rateLimitResponse;
    const input = presignRequestSchema.parse(await readJsonBody(request));
    const objectKey = `events/${input.eventId}/${randomUUID()}.${fileExtensions[input.contentType]}`;
    const upload = await createUploadUrl(objectKey, input.contentType, input.size);
    return NextResponse.json({ objectKey, ...upload });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
