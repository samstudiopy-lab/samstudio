"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "#stories", label: "Stories" },
  { href: "#services", label: "Services" },
  { href: "#packages", label: "Packages" },
  { href: "#films", label: "Films" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" }
];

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
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "border-b border-charcoal/10 bg-ivory/92 text-charcoal backdrop-blur-md"
            : "bg-gradient-to-b from-charcoal/70 to-transparent text-ivory"
        }`}
      >
        <div className="editorial-container flex h-20 items-center justify-between">
          <Link
            href="/"
            className="group flex flex-col leading-none"
            aria-label={studioName}
          >
            <span className="relative h-12 w-44 overflow-hidden bg-charcoal">
              <Image
                src="/logo.jpeg"
                alt="SAM Studio"
                fill
                loading="eager"
                sizes="176px"
                className="object-cover"
              />
            </span>
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`text-[11px] font-medium uppercase tracking-[0.2em] transition-colors hover:text-gold ${
                  scrolled ? "text-charcoal/80" : "text-ivory/85"
                }`}
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/portfolio"
              className={`text-[11px] font-medium uppercase tracking-[0.2em] transition-colors hover:text-gold ${
                scrolled ? "text-charcoal/80" : "text-ivory/85"
              }`}
            >
              Archive
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <a
              href="#contact"
              className={`hidden border px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] transition-all sm:inline-flex ${
                scrolled
                  ? "border-charcoal bg-charcoal text-ivory hover:border-gold hover:bg-gold hover:text-charcoal"
                  : "border-gold/70 bg-charcoal/40 text-ivory backdrop-blur-sm hover:bg-gold hover:text-charcoal"
              }`}
            >
              Book Your Wedding
            </a>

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
            className="fixed inset-0 z-[90] flex flex-col justify-between bg-charcoal px-8 py-10 text-ivory lg:hidden"
          >
            <div className="flex items-center justify-between">
              <span className="relative h-12 w-44 overflow-hidden bg-charcoal">
                <Image
                  src="/logo.jpeg"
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
                className="inline-flex h-10 w-10 items-center justify-center text-ivory"
              >
                <X size={24} strokeWidth={1.5} />
              </button>
            </div>

            <nav className="flex flex-col gap-6" aria-label="Mobile navigation">
              {NAV_LINKS.map((item, idx) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => setMobileOpen(false)}
                  className="font-serif text-4xl font-light tracking-wide text-ivory transition-colors hover:text-gold"
                >
                  {item.label}
                </motion.a>
              ))}
              <Link
                href="/portfolio"
                onClick={() => setMobileOpen(false)}
                className="font-serif text-4xl font-light tracking-wide text-gold"
              >
                Full Archive
              </Link>
            </nav>

            <div className="border-t border-ivory/15 pt-6">
              <a
                href="#contact"
                onClick={() => setMobileOpen(false)}
                className="inline-flex w-full items-center justify-center bg-gold px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-charcoal"
              >
                Book Your Wedding
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
