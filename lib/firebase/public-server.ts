import { getApps, initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const publicAppName = "sam-studio-public-server";

export class PublicFirebaseConfigurationError extends Error {
  constructor() {
    super("Firebase public configuration is incomplete.");
    this.name = "PublicFirebaseConfigurationError";
  }
}

export function getPublicFirestore() {
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
  };
  if (Object.values(config).some((value) => !value)) {
    throw new PublicFirebaseConfigurationError();
  }
  const app = getApps().find((item) => item.name === publicAppName) ??
    initializeApp(config, publicAppName);
  return getFirestore(app);
}
