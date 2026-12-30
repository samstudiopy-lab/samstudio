import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const identifier = process.argv[2];
const shouldRevoke = process.argv[3] === "--revoke";
const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID?.trim();
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim();
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY
  ?.trim()
  .replace(/^["']|["']$/g, "")
  .replace(/\\n/g, "\n");

if (!identifier || process.argv.length > 4 || (process.argv[3] && !shouldRevoke)) {
  console.error("Usage: node --env-file=.env.local scripts/set-admin-claim.mjs <uid-or-email> [--revoke]");
  process.exitCode = 1;
} else if (!projectId || !clientEmail || !privateKey) {
  console.error("Set FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, and FIREBASE_ADMIN_PRIVATE_KEY first.");
  process.exitCode = 1;
} else {
  const app = initializeApp({
    credential: cert({ projectId, clientEmail, privateKey })
  });
  try {
    const auth = getAuth(app);
    const user = identifier.includes("@")
      ? await auth.getUserByEmail(identifier)
      : await auth.getUser(identifier);
    const customClaims = { ...user.customClaims };
    if (shouldRevoke) {
      delete customClaims.admin;
    } else {
      customClaims.admin = true;
    }
    await auth.setCustomUserClaims(user.uid, customClaims);
    const updated = await auth.getUser(user.uid);
    console.info(
      `Admin claim ${shouldRevoke ? "removed from" : "granted to"} ${updated.email ?? updated.uid} (uid: ${updated.uid}).`,
      updated.customClaims
    );
  } finally {
    await app.delete();
  }
}
