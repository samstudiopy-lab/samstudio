import { NextResponse } from "next/server";
import { apiErrorResponse, readJsonBody } from "@/lib/api/errors";
import { enforceRateLimit } from "@/lib/api/rate-limit";
import { requireAdminSession } from "@/lib/auth/admin-session";
import { deleteR2Object } from "@/lib/cloudflare/r2";
import { objectKeySchema } from "@/lib/validations/content";
import { z } from "zod";

const deleteRequestSchema = z.object({ objectKey: objectKeySchema });

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const identity = await requireAdminSession();
    const rateLimitResponse = enforceRateLimit(`upload-deletes:${identity.uid}`, 60, 60_000);
    if (rateLimitResponse) return rateLimitResponse;
    const { objectKey } = deleteRequestSchema.parse(await readJsonBody(request));
    await deleteR2Object(objectKey);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
