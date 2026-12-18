import { Timestamp } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api/errors";
import { requireAdminSession } from "@/lib/auth/admin-session";
import { getAdminDb } from "@/lib/firebase/admin";

export const runtime = "nodejs";

export async function GET() {
  try {
    await requireAdminSession();
    const snapshot = await getAdminDb()
      .collection("adminActivity")
      .orderBy("createdAt", "desc")
      .limit(12)
      .get();
    const activity = snapshot.docs.map((document) => {
      const data = document.data();
      const createdAt = data.createdAt instanceof Timestamp
        ? data.createdAt.toDate().toISOString()
        : "";
      return {
        id: document.id,
        action: typeof data.action === "string" ? data.action : "update",
        collection: typeof data.collection === "string" ? data.collection : "",
        entityId: typeof data.entityId === "string" ? data.entityId : "",
        createdAt
      };
    });
    return NextResponse.json({ activity });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
