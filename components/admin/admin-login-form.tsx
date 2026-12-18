"use client";

import { FirebaseError } from "firebase/app";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { ArrowRight, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { getFirebaseClient, getFirebaseClientStatus } from "@/lib/firebase/client";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);
    try {
      const firebase = getFirebaseClient();
      if (!firebase) {
        throw new Error("Firebase client settings are missing. Configure NEXT_PUBLIC_FIREBASE_* in the environment.");
      }
      const credential = await signInWithEmailAndPassword(firebase.auth, email.trim(), password);
      const idToken = await credential.user.getIdToken(true);
      const response = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken })
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        throw new Error(result.error ?? "Could not create an administrator session.");
      }
      await signOut(firebase.auth);
      router.replace("/admin/dashboard");
      router.refresh();
    } catch (error) {
      if (error instanceof FirebaseError) {
        setErrorMessage(error.code === "auth/invalid-credential"
          ? "The email or password is incorrect."
          : error.message);
      } else {
        setErrorMessage(error instanceof Error ? error.message : "Sign-in failed. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const firebaseStatus = getFirebaseClientStatus();

  return (
    <main className="admin-login-page">
      <Link className="admin-login-brand" href="/">SAM <span>STUDIO</span></Link>
      <section className="admin-login-card">
        <span className="admin-login-icon"><LockKeyhole size={19} /></span>
        <p className="admin-eyebrow">PRIVATE STUDIO ACCESS</p>
        <h1>Welcome back.</h1>
        <p className="admin-login-copy">Sign in with your authorized studio account.</p>
        {firebaseStatus !== "configured" && (
          <p className="admin-error" role="alert">
            {firebaseStatus === "incomplete"
              ? "Firebase client configuration is incomplete."
              : "Firebase client configuration is required to sign in."}
          </p>
        )}
        {errorMessage && <p className="admin-error" role="alert">{errorMessage}</p>}
        <form onSubmit={handleSubmit} className="admin-form">
          <label className="admin-field admin-login-field">
            Email address
            <input
              type="email"
              autoComplete="username"
              placeholder="you@example.com"
              value={email}
              onChange={(change) => setEmail(change.target.value)}
              required
            />
          </label>
          <label className="admin-field admin-login-field">
            Password
            <input
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(change) => setPassword(change.target.value)}
              required
            />
          </label>
          <button className="admin-button admin-button-primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in…" : "Continue"} <ArrowRight size={15} />
          </button>
        </form>
        <Link className="admin-back-link" href="/">Back to Sam Studio</Link>
      </section>
    </main>
  );
}
