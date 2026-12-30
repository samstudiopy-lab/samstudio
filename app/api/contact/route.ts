import { FirebaseError } from "firebase/app";
import { FieldValue } from "firebase-admin/firestore";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorResponse, readJsonBody } from "@/lib/api/errors";
import { enforceRateLimit, getRequesterAddress } from "@/lib/api/rate-limit";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import {
  getPublicFirestore,
  PublicFirebaseConfigurationError
} from "@/lib/firebase/public-server";

export const runtime = "nodejs";

const inquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().email().max(254),
  phone: z.string().trim().max(40).optional().default(""),
  eventType: z.string().trim().max(100).optional().default(""),
  eventDate: z.string().max(20).optional().default(""),
  eventLocation: z.string().trim().max(200).optional().default(""),
  interestedPackage: z.string().trim().max(120).optional().default(""),
  message: z.string().trim().min(10).max(4000),
  website: z.string().max(0).optional()
});

export async function POST(request: Request) {
  const rateLimitResponse = enforceRateLimit(
    `contact:${getRequesterAddress(request)}`,
    6,
    10 * 60_000
  );
  if (rateLimitResponse) return rateLimitResponse;
  try {
    const body = await readJsonBody(request);
    const input = inquirySchema.parse(body);
    if (input.website) return NextResponse.json({ ok: true });
    const { website: _honeypot, ...inquiry } = input;
    if (isFirebaseAdminConfigured()) {
      await getAdminDb().collection("contactInquiries").add({
        ...inquiry,
        createdAt: FieldValue.serverTimestamp(),
        status: "new"
      });
    } else {
      await addDoc(collection(getPublicFirestore(), "contactInquiries"), {
        ...inquiry,
        createdAt: serverTimestamp(),
        status: "new"
      });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof PublicFirebaseConfigurationError) {
      return NextResponse.json(
        { error: "The enquiry form needs complete Firebase client settings." },
        { status: 503 }
      );
    }
    if (error instanceof FirebaseError) {
      console.error("Could not save the contact enquiry to Firestore.", error);
      return NextResponse.json(
        {
          error: error.code === "permission-denied"
            ? "Firestore is blocking enquiries. Deploy the latest firestore.rules and try again."
            : "The enquiry service could not save your message. Please try again later."
        },
        { status: 503 }
      );
    }
    return apiErrorResponse(error);
  }
}
