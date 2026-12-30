import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS
} from "@/lib/auth/admin-session";
import { getAdminAuth, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { apiErrorResponse, readJsonBody } from "@/lib/api/errors";
import { enforceRateLimit, getRequesterAddress } from "@/lib/api/rate-limit";

const sessionRequestSchema = z.object({
  idToken: z.string().min(1)
});

function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge
  };
}

export async function POST(request: Request) {
  const rateLimitResponse = enforceRateLimit(
    `session-login:${getRequesterAddress(request)}`,
    10,
    15 * 60_000
  );
  if (rateLimitResponse) return rateLimitResponse;
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Admin sign-in is unavailable because server-side Firebase Admin credentials are not configured." },
      { status: 503 }
    );
  }
  try {
    const body = sessionRequestSchema.parse(await readJsonBody(request));
    const auth = getAdminAuth();
    const identity = await auth.verifyIdToken(body.idToken, true);
    if (identity.admin !== true) {
      return NextResponse.json({ error: "This account is not authorized as an administrator." }, { status: 403 });
    }
    const sessionCookie = await auth.createSessionCookie(body.idToken, {
      expiresIn: SESSION_MAX_AGE_SECONDS * 1000
    });
    const response = NextResponse.json({ ok: true });
    response.cookies.set(
      SESSION_COOKIE_NAME,
      sessionCookie,
      sessionCookieOptions(SESSION_MAX_AGE_SECONDS)
    );
    return response;
  } catch (error) {
    const code =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      typeof (error as { code?: unknown }).code === "string"
        ? (error as { code: string }).code
        : "";

    if (
      code === "auth/argument-error" ||
      code === "auth/invalid-id-token" ||
      code === "auth/id-token-expired" ||
      code === "auth/id-token-revoked" ||
      code === "auth/user-disabled" ||
      code === "auth/user-not-found"
    ) {
      return NextResponse.json(
        { error: "The sign-in token is invalid or expired. Please sign in again." },
        { status: 401 }
      );
    }

    if (code.startsWith("auth/") || code.startsWith("app/")) {
      console.error("Firebase Admin session error:", code, error);
      return NextResponse.json(
        {
          error:
            "Firebase Admin could not verify the session. Check server Firebase Admin credentials and network access to Google Auth."
        },
        { status: 503 }
      );
    }

    return apiErrorResponse(error);
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", sessionCookieOptions(0));
  if (!sessionCookie) return response;
  try {
    const auth = getAdminAuth();
    const identity = await auth.verifySessionCookie(sessionCookie, false);
    await auth.revokeRefreshTokens(identity.uid);
  } catch (error) {
    console.error("Could not revoke the Firebase session after clearing the browser cookie.", error);
    return NextResponse.json(
      { error: "The browser session was cleared, but Firebase token revocation failed." },
      { status: 503, headers: response.headers }
    );
  }
  return response;
}
