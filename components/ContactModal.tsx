"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Loader2, X } from "lucide-react";

interface ContactModalProps {
  isOpen: boolean;
  initialPackage?: string;
  onClose: () => void;
}

export function ContactModal({
  isOpen,
  initialPackage = "",
  onClose
}: ContactModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [selectedPackage, setSelectedPackage] = useState(initialPackage);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const resetAndClose = () => {
    setErrorMessage(null);
    setIsSuccess(false);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  const activePackage =
    selectedPackage || initialPackage || "General Studio Inquiry";

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    const composedMessage = `[Package / Session: ${activePackage}]\n${message.trim()}`;

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          eventDate: eventDate.trim(),
          message: composedMessage,
          website: ""
        })
      });

      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const serverError =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof (data as { error?: unknown }).error === "string"
            ? (data as { error: string }).error
            : "Could not send your inquiry. Please check your details and try again.";
        setErrorMessage(serverError);
        setIsSubmitting(false);
        return;
      }

      setIsSuccess(true);
      setIsSubmitting(false);
      setName("");
      setEmail("");
      setPhone("");
      setEventDate("");
      setMessage("");
    } catch {
      setErrorMessage("Network error. Please try again in a moment.");
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Book a session or contact Sam Studio Pondicherry"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.18 }}
          onClick={resetAndClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={
              prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion ? undefined : { opacity: 0, y: 8, scale: 0.98 }
            }
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-lg border border-hairline bg-surface p-6 text-ink shadow-2xl sm:p-8"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-hairline pb-5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                  SAM STUDIO · PONDICHERRY
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-editorial text-ink sm:text-3xl">
                  Reserve a Session
                </h2>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                aria-label="Close contact form"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-hairline bg-canvas text-muted transition-colors hover:border-accent hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {isSuccess ? (
              <div className="py-10 text-center">
                <CheckCircle2
                  className="mx-auto h-10 w-10 text-emerald-500"
                  aria-hidden="true"
                />
                <h3 className="mt-4 font-display text-2xl font-semibold tracking-editorial text-ink">
                  Inquiry Received
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
                  Thank you for reaching out to Sam Studio Pondicherry. Our desk
                  will respond with availability within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="mt-6 inline-flex h-10 items-center justify-center rounded-md bg-accent px-5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent-ink"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {errorMessage && (
                  <div
                    role="alert"
                    className="rounded-md border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-400"
                  >
                    {errorMessage}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
                    >
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Arjun Natarajan"
                      className="mt-1.5 h-10 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
                    >
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={254}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 h-10 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      maxLength={40}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98400 00000"
                      className="mt-1.5 h-10 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-date"
                      className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
                    >
                      Event Date
                    </label>
                    <input
                      id="contact-date"
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-md border border-hairline bg-canvas px-3 font-mono text-xs text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-package"
                    className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
                  >
                    Package / Session Type
                  </label>
                  <select
                    id="contact-package"
                    value={activePackage}
                    onChange={(e) => setSelectedPackage(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
                  >
                    <option value="General Studio Inquiry">
                      General Studio Inquiry
                    </option>
                    <option value="Intimate & Engagement (₹35,000)">
                      Intimate &amp; Engagement (₹35,000)
                    </option>
                    <option value="Full-Day Wedding (₹85,000)">
                      Full-Day Wedding (₹85,000)
                    </option>
                    <option value="Multi-Day Celebration (₹1,65,000)">
                      Multi-Day Celebration (₹1,65,000)
                    </option>
                    <option value="Passport & Studio Portraits">
                      Passport &amp; Studio Portraits
                    </option>
                    <option value="Corporate & Brand Videography">
                      Corporate &amp; Brand Videography
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
                  >
                    Event Details &amp; Location *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    minLength={10}
                    maxLength={4000}
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your venue in Pondicherry / Auroville, timings, and photography or videography needs..."
                    className="mt-1.5 w-full rounded-md border border-hairline bg-canvas p-3 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-hairline pt-4">
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="inline-flex h-10 items-center justify-center rounded-md border border-hairline bg-canvas px-4 font-mono text-xs uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-accent px-5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-50"
                  >
                    {isSubmitting && (
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    Send Inquiry
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
