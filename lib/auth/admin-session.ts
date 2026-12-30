import { cookies } from "next/headers";
import { getAdminAuth } from "@/lib/firebase/admin";
import type { SessionIdentity } from "@/types/content";

export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 5;
export const SESSION_COOKIE_NAME =
  process.env.NODE_ENV === "production"
    ? "__Host-sam-studio-session"
    : "sam-studio-session";

export class UnauthorizedError extends Error {
  constructor(message = "An administrator session is required.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export async function getAdminSession(): Promise<SessionIdentity | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!sessionCookie) return null;
  try {
    const decoded = await getAdminAuth().verifySessionCookie(sessionCookie, true);
    if (decoded.admin !== true) return null;
    return { uid: decoded.uid, email: decoded.email };
  } catch (error) {
    console.error("Could not verify the administrator session.", error);
    return null;
  }
}

export async function requireAdminSession(): Promise<SessionIdentity> {
  const identity = await getAdminSession();
  if (!identity) throw new UnauthorizedError();
  return identity;
}
