"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { publicNavigation } from "@/components/public/navigation";

export function StudioLoader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setVisible(false), prefersReduced ? 150 : 1200);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-charcoal text-ivory"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center text-center"
          >
            <span className="relative h-16 w-52 overflow-hidden bg-charcoal sm:h-20 sm:w-64">
              <Image
                src="/logo.jpeg"
                alt="SAM Studio"
                fill
                loading="eager"
                sizes="256px"
                className="object-cover"
              />
            </span>
            <span className="mt-4 font-mono text-[10px] uppercase tracking-[0.42em] text-gold">
              Luxury Wedding House
            </span>
            <div className="mt-6 h-[1px] w-36 overflow-hidden bg-ivory/15">
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "0%" }}
                transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full bg-gold"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function BrandHeader({ studioName }: { studioName: string }) {
  const [visible, setVisible] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAtTop, setIsAtTop] = useState(true);

  useEffect(() => {
    if (!mobileOpen) return;

    const root = document.documentElement;
    const body = document.body;
    const previousRootOverflow = root.style.overflow;
    const previousBodyOverflow = body.style.overflow;

    root.style.overflow = "hidden";
    body.style.overflow = "hidden";

    return () => {
      root.style.overflow = previousRootOverflow;
      body.style.overflow = previousBodyOverflow;
    };
  }, [mobileOpen]);

  useEffect(() => {
    let previousScrollY = window.scrollY;
    const onScroll = () => {
      const currentScrollY = window.scrollY;
      setIsAtTop(currentScrollY <= 48);

      if (currentScrollY <= 48 || currentScrollY < previousScrollY) {
        setVisible(true);
      } else if (currentScrollY > previousScrollY) {
        setVisible(false);
      }

      previousScrollY = currentScrollY;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        aria-hidden={!visible && !mobileOpen}
        inert={!visible && !mobileOpen}
        className={`fixed inset-x-0 top-0 z-50 border-b border-white/10 text-white transition-all duration-500 ${
          isAtTop ? "bg-black/25 backdrop-blur-sm" : "bg-black"
        } ${
          visible || mobileOpen
            ? "translate-y-0"
            : "pointer-events-none -translate-y-full"
        }`}
      >
        <div className="editorial-container flex h-20 items-center justify-between">
          <Link
            href="/"
            className="group flex flex-col leading-none"
            aria-label={studioName}
          >
            <span className="relative h-12 w-44 overflow-hidden bg-black">
              <Image
                src="/logo.png"
                alt="SAM Studio"
                fill
                loading="eager"
                sizes="176px"
                className="object-cover"
              />
            </span>
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary navigation">
            {publicNavigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/85 transition-colors hover:text-gold"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-10 w-10 items-center justify-center lg:hidden"
            >
              <Menu size={22} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex h-[100dvh] flex-col justify-between overflow-x-hidden overflow-y-auto overscroll-contain bg-charcoal pl-[calc(2rem+env(safe-area-inset-left))] pr-[calc(2rem+env(safe-area-inset-right))] pt-[calc(2.5rem+env(safe-area-inset-top))] pb-[calc(2.5rem+env(safe-area-inset-bottom))] text-ivory lg:hidden"
          >
            <div className="flex items-center justify-between">
              <span className="relative h-12 w-44 overflow-hidden bg-charcoal">
                <Image
                  src="/logo.png"
                  alt="SAM Studio"
                  fill
                  sizes="176px"
                  className="object-cover"
                />
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-11 w-11 items-center justify-center text-ivory"
              >
                <X size={24} strokeWidth={1.5} />
              </button>
            </div>

            <nav className="flex flex-col gap-6" aria-label="Mobile navigation">
              {publicNavigation.map((item, idx) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="font-serif text-4xl font-light tracking-wide text-ivory transition-colors hover:text-gold"
                >
                  <motion.span
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="inline-block"
                  >
                    {item.label}
                  </motion.span>
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
