"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, MapPin, Search, X } from "lucide-react";
import { format, parseISO } from "date-fns";
import type { EventDocument } from "@/types/event";

interface CommandSearchProps {
  isOpen: boolean;
  onClose: () => void;
  events: EventDocument[];
  onSelectEventDate: (dateKey: string) => void;
}

export function CommandSearch({
  isOpen,
  onClose,
  events,
  onSelectEventDate
}: CommandSearchProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredEvents = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return events.slice(0, 8);
    return events.filter((evt) => {
      return (
        evt.title.toLowerCase().includes(term) ||
        evt.location.toLowerCase().includes(term) ||
        evt.category.toLowerCase().includes(term) ||
        evt.eventDate.includes(term)
      );
    });
  }, [events, query]);

  const handleClose = () => {
    setQuery("");
    setActiveIndex(0);
    onClose();
  };

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setQuery("");
        setActiveIndex(0);
        onClose();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((prev) =>
          filteredEvents.length === 0 ? 0 : (prev + 1) % filteredEvents.length
        );
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((prev) =>
          filteredEvents.length === 0
            ? 0
            : (prev - 1 + filteredEvents.length) % filteredEvents.length
        );
      } else if (event.key === "Enter" && filteredEvents[activeIndex]) {
        event.preventDefault();
        onSelectEventDate(filteredEvents[activeIndex].eventDate);
        setQuery("");
        setActiveIndex(0);
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, filteredEvents, isOpen, onClose, onSelectEventDate]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search event archive"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-[12vh] backdrop-blur-sm"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-lg border border-hairline bg-surface shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-hairline px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Search by event title, location, category, or YYYY-MM-DD..."
                aria-label="Search events"
                className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close search"
                className="inline-flex h-7 w-7 items-center justify-center rounded border border-hairline text-muted transition-colors hover:text-ink"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[54vh] overflow-y-auto p-2">
              {filteredEvents.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="font-display text-base text-ink">
                    No matching events found
                  </p>
                  <p className="mt-1 font-mono text-xs text-muted">
                    Try a city, category, or date such as 2026-12-21
                  </p>
                </div>
              ) : (
                <ul role="listbox" aria-label="Matching events" className="space-y-1">
                  {filteredEvents.map((evt, index) => {
                    const isActive = index === activeIndex;
                    const formattedDate = format(
                      parseISO(evt.eventDate),
                      "dd MMM yyyy"
                    );
                    return (
                      <li key={evt.id} role="option" aria-selected={isActive}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={() => {
                            onSelectEventDate(evt.eventDate);
                            handleClose();
                          }}
                          className={`flex w-full items-center justify-between gap-4 rounded-md px-3.5 py-3 text-left transition-colors ${
                            isActive
                              ? "bg-surface-hover text-ink"
                              : "text-muted hover:bg-surface-hover/60 hover:text-ink"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                                {evt.category}
                              </span>
                              <span className="font-mono text-[10px] text-muted">
                                •
                              </span>
                              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-muted">
                                <MapPin className="h-3 w-3" aria-hidden="true" />
                                {evt.location}
                              </span>
                            </div>
                            <p className="mt-1 truncate font-display text-sm font-medium text-ink">
                              {evt.title}
                            </p>
                          </div>

                          <div className="flex shrink-0 flex-col items-end gap-1 font-mono text-[11px] tabular-nums">
                            <span className="inline-flex items-center gap-1.5 text-ink">
                              <Calendar className="h-3 w-3 text-accent" aria-hidden="true" />
                              {formattedDate}
                            </span>
                            <span className="text-[10px] text-muted">
                              {String(evt.photos.length).padStart(2, "0")} FRAMES
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-hairline bg-canvas/60 px-4 py-2 font-mono text-[10px] text-muted">
              <span>↑↓ NAVIGATE · ↵ JUMP TO DATE</span>
              <span>ESC TO CLOSE</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
