"use client";

import {
  FirebaseError,
  getApp,
  getApps,
  initializeApp,
  type FirebaseApp
} from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  type Firestore
} from "firebase/firestore";

interface FirebaseClient {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
}

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

const requiredConfigValues = Object.values(firebaseConfig);
const hasFirebaseClientConfig = requiredConfigValues.every((value) => Boolean(value));
const hasPartialFirebaseClientConfig =
  requiredConfigValues.some(Boolean) && !hasFirebaseClientConfig;

let cachedClient: FirebaseClient | null = null;

export function getFirebaseClient() {
  if (!hasFirebaseClientConfig) {
    if (hasPartialFirebaseClientConfig) {
      throw new Error("Firebase client configuration is incomplete. Check the NEXT_PUBLIC_FIREBASE_* variables.");
    }
    return null;
  }
  if (cachedClient) return cachedClient;

  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  let db: Firestore;
  try {
    db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
  } catch (error) {
    if (!(error instanceof FirebaseError) || error.code !== "failed-precondition") {
      throw error;
    }
    console.warn(
      "Firestore was already initialized before its transport settings were applied. Reload the page to enable automatic transport detection."
    );
    db = getFirestore(app);
  }
  cachedClient = { app, auth: getAuth(app), db };
  return cachedClient;
}

export function getFirebaseClientStatus(): "configured" | "missing" | "incomplete" {
  if (hasFirebaseClientConfig) return "configured";
  return hasPartialFirebaseClientConfig ? "incomplete" : "missing";
}
