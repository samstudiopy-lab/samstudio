"use client";

import { getStorage, type FirebaseStorage } from "firebase/storage";
import { getFirebaseClient, getFirebaseClientStatus } from "@/lib/firebase/client";

interface FirebaseClientBundle {
  app: NonNullable<ReturnType<typeof getFirebaseClient>>["app"];
  db: NonNullable<ReturnType<typeof getFirebaseClient>>["db"];
  storage: FirebaseStorage;
}

export function hasFirebaseConfig(): boolean {
  return getFirebaseClientStatus() === "configured";
}

let cachedBundle: FirebaseClientBundle | null = null;

/**
 * Returns a singleton Firebase client bundle when all public env vars are present.
 * Returns null gracefully when running without Firebase credentials.
 */
export function getFirebaseShowcaseClient(): FirebaseClientBundle | null {
  if (!hasFirebaseConfig()) {
    return null;
  }

  if (cachedBundle) {
    return cachedBundle;
  }

  const client = getFirebaseClient();
  if (!client) return null;
  cachedBundle = { app: client.app, db: client.db, storage: getStorage(client.app) };
  return cachedBundle;
}
