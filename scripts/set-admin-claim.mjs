import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const uid = process.argv[2];
const shouldRevoke = process.argv[3] === "--revoke";
const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

if (!uid || process.argv.length > 4 || (process.argv[3] && !shouldRevoke)) {
  console.error("Usage: node scripts/set-admin-claim.mjs <firebase-user-uid> [--revoke]");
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
    const user = await auth.getUser(uid);
    const customClaims = { ...user.customClaims };
    if (shouldRevoke) {
      delete customClaims.admin;
    } else {
      customClaims.admin = true;
    }
    await auth.setCustomUserClaims(uid, customClaims);
    console.info(`Admin claim ${shouldRevoke ? "removed from" : "granted to"} ${uid}.`);
  } finally {
    await app.delete();
  }
}
