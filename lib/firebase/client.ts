"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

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

export function getFirebaseClient() {
  if (!hasFirebaseClientConfig) {
    if (hasPartialFirebaseClientConfig) {
      throw new Error("Firebase client configuration is incomplete. Check the NEXT_PUBLIC_FIREBASE_* variables.");
    }
    return null;
  }
  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  return { app, auth: getAuth(app), db: getFirestore(app) };
}

export function getFirebaseClientStatus(): "configured" | "missing" | "incomplete" {
  if (hasFirebaseClientConfig) return "configured";
  return hasPartialFirebaseClientConfig ? "incomplete" : "missing";
}
