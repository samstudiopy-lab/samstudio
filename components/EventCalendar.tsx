"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isSameDay,
  parseISO,
  startOfMonth,
  subMonths
} from "date-fns";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Images,
  ListFilter,
  MapPin,
  RotateCcw
} from "lucide-react";
import type { EventDocument } from "@/types/event";
import { BentoGallery } from "@/components/BentoGallery";

type ExplorerMode = "calendar" | "timeline";

interface EventCalendarProps {
  events: EventDocument[];
  eventsByDate: Map<string, EventDocument[]>;
  availableDates: string[];
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  onReturnToLatest: () => void;
  onOpenLightbox: (event: EventDocument, photoIndex: number) => void;
  isLoading: boolean;
}

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

export function EventCalendar({
  events,
  eventsByDate,
  availableDates,
  selectedDate,
  onSelectDate,
  onReturnToLatest,
  onOpenLightbox,
  isLoading
}: EventCalendarProps) {
  const prefersReducedMotion = useReducedMotion();
  const [mode, setMode] = useState<ExplorerMode>("calendar");
  const [monthState, setMonthState] = useState<{
    baseDate: string;
    month: Date;
  }>(() => ({
    baseDate: selectedDate,
    month: selectedDate
      ? startOfMonth(parseISO(selectedDate))
      : startOfMonth(new Date())
  }));

  const visibleMonth =
    monthState.baseDate === selectedDate
      ? monthState.month
      : selectedDate
      ? startOfMonth(parseISO(selectedDate))
      : startOfMonth(new Date());

  const monthDays = useMemo(() => {
    const start = startOfMonth(visibleMonth);
    const end = endOfMonth(visibleMonth);
    return eachDayOfInterval({ start, end });
  }, [visibleMonth]);

  const leadingEmptyDays = useMemo(() => {
    return getDay(startOfMonth(visibleMonth));
  }, [visibleMonth]);

  const selectedDayEvents = useMemo(() => {
    return eventsByDate.get(selectedDate) ?? [];
  }, [eventsByDate, selectedDate]);

  const today = useMemo(() => new Date(), []);

  return (
    <section
      id="archive"
      aria-label="Date-driven event archive"
      className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6 sm:py-24 lg:px-10"
    >
      {/* Section Header & Mode Switcher */}
      <div className="flex flex-col justify-between gap-6 border-b border-hairline pb-8 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
            02 / CHRONOLOGICAL ARCHIVE
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-editorial text-ink sm:text-5xl">
            Date-Driven Index
          </h2>
          <p className="mt-3 max-w-measure text-sm leading-relaxed text-muted">
            Select any recorded date to inspect multi-event commissions, field
            coordinates, and up to ten high-resolution frames per session.
          </p>
        </div>

        {/* Segmented Control: Calendar Grid vs Timeline Strip */}
        <div
          role="tablist"
          aria-label="Archive navigation mode"
          className="inline-flex w-fit items-center rounded-md border border-hairline bg-surface p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "calendar"}
            onClick={() => setMode("calendar")}
            className={`inline-flex items-center gap-2 rounded px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
              mode === "calendar"
                ? "bg-surface-hover text-ink"
                : "text-muted hover:text-ink"
            }`}
          >
            <CalendarIcon className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Calendar Grid
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "timeline"}
            onClick={() => setMode("timeline")}
            className={`inline-flex items-center gap-2 rounded px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
              mode === "timeline"
                ? "bg-surface-hover text-ink"
                : "text-muted hover:text-ink"
            }`}
          >
            <ListFilter className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Timeline Strip
          </button>
        </div>
      </div>

      {/* Navigation Surface */}
      <div className="mt-8 rounded-lg border border-hairline bg-surface">
        {mode === "calendar" ? (
          <div className="p-4 sm:p-6 lg:p-8">
            {/* Month Controls */}
            <div className="flex items-center justify-between gap-4 border-b border-hairline pb-5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  ACTIVE PERIOD
                </p>
                <h3 className="mt-1 font-display text-2xl font-medium tracking-editorial text-ink">
                  {format(visibleMonth, "MMMM yyyy")}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setMonthState({
                      baseDate: selectedDate,
                      month: subMonths(visibleMonth, 1)
                    })
                  }
                  aria-label="Previous month"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-hairline bg-canvas text-muted transition-colors hover:border-accent/60 hover:text-ink"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setMonthState({
                      baseDate: selectedDate,
                      month: addMonths(visibleMonth, 1)
                    })
                  }
                  aria-label="Next month"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-hairline bg-canvas text-muted transition-colors hover:border-accent/60 hover:text-ink"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Weekday Header */}
            <div className="mt-5 grid grid-cols-7 gap-1.5 text-center sm:gap-2">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="mt-1 grid grid-cols-7 gap-1.5 sm:gap-2">
              {Array.from({ length: leadingEmptyDays }).map((_, idx) => (
                <div key={`empty-${idx}`} className="h-14 sm:h-16" aria-hidden="true" />
              ))}

              {monthDays.map((day) => {
                const dateKey = format(day, "yyyy-MM-dd");
                const dayEvents = eventsByDate.get(dateKey) ?? [];
                const hasEvents = dayEvents.length > 0;
                const isSelected = dateKey === selectedDate;
                const isToday = isSameDay(day, today);
                const photoCount = dayEvents.reduce(
                  (sum, item) => sum + item.photos.length,
                  0
                );

                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => onSelectDate(dateKey)}
                    aria-label={`${format(day, "MMMM d, yyyy")}${
                      hasEvents
                        ? `, ${dayEvents.length} event${
                            dayEvents.length > 1 ? "s" : ""
                          }, ${photoCount} photos`
                        : ", no recorded events"
                    }`}
                    aria-pressed={isSelected}
                    className={`group relative flex h-14 flex-col items-center justify-center rounded-md border font-mono text-xs tabular-nums transition-colors sm:h-16 ${
                      isSelected
                        ? "border-accent bg-accent text-accent-ink font-semibold"
                        : hasEvents
                        ? "border-hairline bg-canvas text-ink hover:border-accent/70 hover:bg-surface-hover"
                        : "border-transparent bg-transparent text-muted hover:border-hairline hover:bg-canvas/50 hover:text-ink"
                    }`}
                  >
                    <span>{format(day, "d")}</span>

                    {isToday && !isSelected && (
                      <span className="mt-0.5 text-[8px] uppercase tracking-widest text-muted">
                        TODAY
                      </span>
                    )}

                    {hasEvents && (
                      <span
                        className={`mt-1 h-1.5 w-1.5 rounded-full ${
                          isSelected ? "bg-accent-ink" : "bg-accent"
                        }`}
                      />
                    )}

                    {/* Hover Telemetry Badge */}
                    {hasEvents && (
                      <span className="pointer-events-none absolute -top-8 left-1/2 z-20 hidden -translate-x-1/2 whitespace-nowrap rounded border border-hairline bg-canvas px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink shadow-md group-hover:block">
                        {dayEvents.length}EVT · {photoCount}F
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-accent" />
                  Recorded Event
                </span>
                <span className="tabular-nums">
                  {availableDates.length} ACTIVE DATES
                </span>
              </div>
              <span className="tabular-nums text-ink">
                SELECTED: {selectedDate}
              </span>
            </div>
          </div>
        ) : (
          /* Horizontal Scrollable Timeline Strip */
          <div className="p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              <span>CHRONOLOGICAL TIMELINE ({events.length} EVENTS)</span>
              <span>SCROLL HORIZONTALLY →</span>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-2">
              {availableDates.map((dateKey) => {
                const dayEvents = eventsByDate.get(dateKey) ?? [];
                const totalPhotos = dayEvents.reduce(
                  (acc, item) => acc + item.photos.length,
                  0
                );
                const isSelected = dateKey === selectedDate;
                const firstEvent = dayEvents[0];

                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => onSelectDate(dateKey)}
                    className={`flex min-w-[230px] shrink-0 flex-col justify-between rounded-md border p-4 text-left transition-colors ${
                      isSelected
                        ? "border-accent bg-surface-hover"
                        : "border-hairline bg-canvas hover:border-accent/60 hover:bg-surface-hover/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
                      <span className="text-accent">
                        {format(parseISO(dateKey), "dd MMM yyyy")}
                      </span>
                      <span className="tabular-nums text-muted">
                        {String(totalPhotos).padStart(2, "0")}F
                      </span>
                    </div>

                    <p className="mt-3 line-clamp-2 font-display text-sm font-medium text-ink">
                      {firstEvent?.title ?? "Archived Session"}
                    </p>

                    <p className="mt-2 font-mono text-[10px] text-muted">
                      {dayEvents.length > 1
                        ? `+${dayEvents.length - 1} more on this date`
                        : firstEvent?.location}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Selected Date Stage */}
      <div className="mt-10">
        {isLoading ? (
          <div className="space-y-4 rounded-lg border border-hairline bg-surface p-6">
            <div className="shimmer-surface h-6 w-48 rounded" />
            <div className="shimmer-surface h-10 w-96 rounded" />
            <div className="shimmer-surface h-72 w-full rounded" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedDate}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {selectedDayEvents.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border border-hairline bg-surface px-6 py-20 text-center">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
                    {format(parseISO(selectedDate), "dd MMMM yyyy")}
                  </p>
                  <h3 className="mt-3 font-display text-2xl font-medium tracking-editorial text-ink sm:text-3xl">
                    No Events Recorded on This Date
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-muted">
                    Select a bronze-marked date on the calendar or return to the
                    most recent transmission in the archive.
                  </p>
                  <button
                    type="button"
                    onClick={onReturnToLatest}
                    className="mt-6 inline-flex h-10 items-center gap-2 rounded-md border border-hairline bg-canvas px-4 font-mono text-xs uppercase tracking-[0.14em] text-ink transition-colors hover:border-accent hover:text-accent"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Return to Latest Event
                  </button>
                </div>
              ) : (
                <div className="space-y-14">
                  {selectedDayEvents.map((eventItem, eventIdx) => (
                    <article
                      key={eventItem.id}
                      className="rounded-lg border border-hairline bg-surface p-4 sm:p-6 lg:p-8"
                    >
                      {/* Metadata Telemetry Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-accent">
                            {eventItem.category}
                          </span>
                          <span className="tabular-nums text-ink">
                            {format(parseISO(eventItem.eventDate), "dd MMM yyyy")}
                          </span>
                          {eventItem.eventTime && (
                            <span className="inline-flex items-center gap-1.5 tabular-nums">
                              <Clock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                              {eventItem.eventTime}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                            {eventItem.location}
                          </span>
                        </div>

                        <div className="flex items-center gap-4 tabular-nums">
                          {selectedDayEvents.length > 1 && (
                            <span className="text-muted">
                              ENTRY {String(eventIdx + 1).padStart(2, "0")} /{" "}
                              {String(selectedDayEvents.length).padStart(2, "0")}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1.5 text-ink">
                            <Images className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                            {String(eventItem.photos.length).padStart(2, "0")} / 10
                            FRAMES
                          </span>
                        </div>
                      </div>

                      {/* Event Title & Editorial Description */}
                      <div className="my-6 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
                        <h3 className="font-display text-2xl font-semibold tracking-editorial text-ink sm:text-4xl lg:col-span-7">
                          {eventItem.title}
                        </h3>
                        <p className="max-w-measure text-sm leading-relaxed text-muted lg:col-span-5">
                          {eventItem.description}
                        </p>
                      </div>

                      {/* Adaptive 1-10 Photo Bento Grid */}
                      <BentoGallery
                        photos={eventItem.photos}
                        eventTitle={eventItem.title}
                        onSelectPhoto={(photoIdx) =>
                          onOpenLightbox(eventItem, photoIdx)
                        }
                      />
                    </article>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
