"use client";

import { FirebaseError } from "firebase/app";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { getFirebaseClient, getFirebaseClientStatus } from "@/lib/firebase/client";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
      const responseBody = await response.text();
      if (!responseBody.trim()) {
        throw new Error(
          response.ok
            ? "The sign-in service returned an empty response. Please try again."
            : `The sign-in service could not create a session (HTTP ${response.status}). Please try again.`
        );
      }
      let result: unknown;
      try {
        result = JSON.parse(responseBody);
      } catch {
        throw new Error(
          `The sign-in service returned an invalid response (HTTP ${response.status}). Please try again.`
        );
      }
      const serverError =
        typeof result === "object" &&
        result !== null &&
        "error" in result &&
        typeof result.error === "string"
          ? result.error
          : null;
      const sessionCreated =
        typeof result === "object" &&
        result !== null &&
        "ok" in result &&
        result.ok === true;
      if (!response.ok || !sessionCreated) {
        throw new Error(
          serverError ?? `Could not create an administrator session (HTTP ${response.status}).`
        );
      }
      await signOut(firebase.auth);
      router.replace("/admin/dashboard");
      router.refresh();
    } catch (error) {
      if (error instanceof FirebaseError) {
        if (error.code === "auth/invalid-credential") {
          setErrorMessage("The email or password is incorrect.");
        } else if (error.code === "auth/network-request-failed") {
          setErrorMessage(
            "Could not reach Firebase Authentication. Check your internet connection and make sure your browser or network allows requests to identitytoolkit.googleapis.com, then try again."
          );
        } else {
          setErrorMessage(error.message);
        }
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
      <aside className="admin-login-aside">
        <Link className="admin-login-brand" href="/" aria-label="Sam Studio home">
          <span className="admin-login-logo">
            <Image src="/samstudioWhite.png" alt="SAM STUDIO" fill sizes="160px" loading="eager" unoptimized className="object-contain object-left" />
          </span>
          <span className="admin-login-brand-tagline">PHOTOGRAPHY &amp; CINEMA</span>
        </Link>

        <div className="admin-login-story">
          <p className="admin-login-kicker">THE ART OF REMEMBERING</p>
          <h2>
            Every moment,
            <br />
            <em>made timeless.</em>
          </h2>
          <p>
            A quiet space to care for the stories, images, and details that make
            every celebration unforgettable.
          </p>
        </div>

        <p className="admin-login-location">PONDICHERRY <span>·</span> INDIA</p>
      </aside>

      <section className="admin-login-main" aria-labelledby="admin-login-title">
        <div className="admin-login-card">
          <span className="admin-login-icon" aria-hidden="true">
            <LockKeyhole size={18} strokeWidth={1.6} />
          </span>
          <p className="admin-eyebrow">PRIVATE STUDIO ACCESS</p>
          <h1 id="admin-login-title">Welcome back.</h1>
          <p className="admin-login-copy">Sign in with your authorized studio account.</p>
          {firebaseStatus !== "configured" && (
            <p className="admin-error" role="alert">
              {firebaseStatus === "incomplete"
                ? "Firebase client configuration is incomplete."
                : "Firebase client configuration is required to sign in."}
            </p>
          )}
          {errorMessage && <p className="admin-error" role="alert">{errorMessage}</p>}
          <form onSubmit={handleSubmit} className="admin-login-form">
            <label className="admin-field admin-login-field">
              <span>Email address</span>
              <input
                type="email"
                autoComplete="username"
                placeholder="you@example.com"
                value={email}
                onChange={(change) => setEmail(change.target.value)}
                required
              />
            </label>
            <div className="admin-field admin-login-field admin-login-password-field">
              <label htmlFor="admin-password">Password</label>
              <div className="admin-login-password-input">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(change) => setPassword(change.target.value)}
                  required
                />
                <button
                  type="button"
                  className="admin-login-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword
                    ? <EyeOff size={18} strokeWidth={1.6} aria-hidden="true" />
                    : <Eye size={18} strokeWidth={1.6} aria-hidden="true" />}
                </button>
              </div>
            </div>
            <button className="admin-button admin-button-primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Signing in…" : "Continue"} <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>
          <Link className="admin-back-link" href="/">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to Sam Studio
          </Link>
        </div>
        <p className="admin-login-footnote">
          <LockKeyhole size={13} aria-hidden="true" />
          Secure sign-in for authorized studio members
        </p>
      </section>
    </main>
  );
}
