"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  CalendarDays,
  Camera,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin
} from "lucide-react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  subMonths
} from "date-fns";
import { useMemo, useState } from "react";
import type { KeyboardEvent } from "react";
import Link from "next/link";
import type { CategoryRecord, EventRecord } from "@/types/content";

function countPhotos(value: number) {
  return String(value).padStart(2, "0");
}

function getEventUrl(event: EventRecord) {
  const slug = event.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `/events/${slug || "event"}--${event.id}`;
}

export function EventExplorer({
  events,
  categories,
  onOpenPhoto
}: {
  events: EventRecord[];
  categories: CategoryRecord[];
  onOpenPhoto: (event: EventRecord, index: number) => void;
}) {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(today));
  const [selectedDate, setSelectedDate] = useState(today);
  const selectedEvents = useMemo(
    () => events.filter((event) => event.eventDate === format(selectedDate, "yyyy-MM-dd")),
    [events, selectedDate]
  );
  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth)
  });
  const firstDayOffset = (startOfMonth(currentMonth).getDay() + 6) % 7;
  const eventDates = [...new Set(events.map((event) => event.eventDate))].slice(0, 7);
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const galleryEvents = selectedEvents;
  const galleryItems = galleryEvents.flatMap((event) =>
    event.photos.map((photo, index) => ({ event, photo, index }))
  ).slice(0, 10);
  const totalPhotoCount = selectedEvents.reduce((total, event) => total + event.photos.length, 0);

  function onCalendarKeyDown(keyboardEvent: KeyboardEvent<HTMLButtonElement>, date: Date) {
    const direction = keyboardEvent.key === "ArrowRight" ? 1 :
      keyboardEvent.key === "ArrowLeft" ? -1 :
        keyboardEvent.key === "ArrowDown" ? 7 :
          keyboardEvent.key === "ArrowUp" ? -7 : 0;
    if (direction === 0) return;
    keyboardEvent.preventDefault();
    const nextDate = new Date(date);
    nextDate.setDate(date.getDate() + direction);
    setSelectedDate(nextDate);
    if (!isSameMonth(nextDate, currentMonth)) setCurrentMonth(startOfMonth(nextDate));
    document.querySelector<HTMLButtonElement>(`[data-date="${format(nextDate, "yyyy-MM-dd")}"]`)?.focus();
  }

  function returnToLatest() {
    const newest = events[0];
    if (!newest) return;
    const date = parseISO(newest.eventDate);
    setSelectedDate(date);
    setCurrentMonth(startOfMonth(date));
  }

  return (
    <section id="archive" className="archive-section">
      <div className="section-wrap">
        <div className="archive-heading">
          <div>
            <p className="section-kicker mono"><span>07</span> / THE LIVING ARCHIVE</p>
            <h2>Days that became<br /><em>something more.</em></h2>
          </div>
          <p className="archive-heading-note">Pick a day. There’s a little story<br />waiting there for you.</p>
        </div>
        {eventDates.length > 0 && (
          <div className="event-timeline" aria-label="Recent event dates">
            <span className="mono">RECENT DATES</span>
            {eventDates.map((date) => (
              <button
                type="button"
                key={date}
                className={date === format(selectedDate, "yyyy-MM-dd") ? "is-selected" : ""}
                onClick={() => {
                  const nextDate = parseISO(date);
                  setSelectedDate(nextDate);
                  setCurrentMonth(startOfMonth(nextDate));
                }}
              >
                {format(parseISO(date), "dd MMM")}
              </button>
            ))}
          </div>
        )}
        <div className="archive-grid">
          <div className="calendar-panel">
            <div className="calendar-heading">
              <div>
                <p className="calendar-label mono">TURN BACK A PAGE</p>
                <h3>{format(currentMonth, "MMMM")} <span>{format(currentMonth, "yyyy")}</span></h3>
              </div>
              <div className="calendar-controls">
                <button className="icon-button" aria-label="Previous month" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}><ChevronLeft size={17} /></button>
                <button className="icon-button" aria-label="Next month" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}><ChevronRight size={17} /></button>
              </div>
            </div>
            <div className="calendar-grid" aria-label={`Calendar for ${format(currentMonth, "MMMM yyyy")}`}>
              {["M", "T", "W", "T", "F", "S", "S"].map((weekday, index) => (
                <span className="calendar-weekday mono" key={`${weekday}-${index}`}>{weekday}</span>
              ))}
              {Array.from({ length: firstDayOffset }, (_, index) => (
                <span key={`empty-${index}`} className="calendar-empty" aria-hidden="true" />
              ))}
              {days.map((day) => {
                const eventCount = events.filter((event) => event.eventDate === format(day, "yyyy-MM-dd")).length;
                const selected = isSameDay(day, selectedDate);
                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    aria-label={`${format(day, "MMMM d, yyyy")}${eventCount ? `, ${eventCount} ${eventCount === 1 ? "event" : "events"}` : ""}`}
                    aria-pressed={selected}
                    className={`calendar-day${selected ? " is-selected" : ""}${eventCount ? " has-event" : ""}${isToday(day) ? " is-today" : ""}`}
                    data-date={format(day, "yyyy-MM-dd")}
                    onClick={() => setSelectedDate(day)}
                    onKeyDown={(event) => onCalendarKeyDown(event, day)}
                  >
                    {format(day, "d")}
                    {eventCount > 0 && <span className="calendar-dot">{eventCount > 1 ? eventCount : ""}</span>}
                  </button>
                );
              })}
            </div>
            <div className="calendar-legend mono"><span className="calendar-dot" /> A DAY WE WERE THERE</div>
            <div className="calendar-selected mono">
              <CalendarDays size={14} />
              {format(selectedDate, "EEEE, dd MMMM yyyy").toUpperCase()}
            </div>
          </div>
          <div className="day-stories" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={format(selectedDate, "yyyy-MM-dd")}
                className="day-content"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
              >
                {selectedEvents.length > 0 ? selectedEvents.map((event) => (
                  <article key={event.id} className="day-story">
                    <div className="day-story-meta mono">
                      <span>{categoryNames.get(event.categoryId) ?? "A DAY TO REMEMBER"}</span>
                      <span>{event.eventTime || "ALL DAY"}</span>
                    </div>
                    <h3>{event.title}</h3>
                    <p className="day-story-description">{event.description}</p>
                    {event.location && <p className="day-story-location"><MapPin size={13} /> {event.location}</p>}
                    <div className="photo-counter mono"><Camera size={14} /> {countPhotos(event.photos.length)} <span>/</span> {countPhotos(10)} PHOTOGRAPHS</div>
                    <div className="day-story-actions">
                      <Link className="text-link" href={getEventUrl(event)}>Open gallery <ArrowUpRight size={14} /></Link>
                      <Link className="text-link" href="/contact">Contact the studio <ArrowUpRight size={14} /></Link>
                    </div>
                  </article>
                )) : (
                  <div className="empty-day">
                    <span className="empty-day-mark"><Heart size={20} strokeWidth={1} /></span>
                    <p className="empty-day-date mono">{format(selectedDate, "dd · MM · yyyy")}</p>
                    <h3>A day just for you.</h3>
                    <p>No published stories on this date. Maybe something wonderful happened anyway.</p>
                    {events.length > 0 && <button className="text-link" onClick={returnToLatest}>See the latest story <ArrowUpRight size={14} /></button>}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
      <div className="gallery-section section-wrap">
        <div className="gallery-heading">
          <p className="mono gallery-date-label">
            {selectedEvents.length > 0 ? format(selectedDate, "dd MMMM yyyy").toUpperCase() : "NO STORY ON THIS DATE"}
          </p>
          <p className="mono gallery-count">{countPhotos(totalPhotoCount)} PHOTOGRAPHS</p>
        </div>
        {galleryItems.length > 0 ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedEvents.length ? selectedEvents.map((event) => event.id).join("-") : "latest"}
              className="photo-grid"
              data-count={galleryItems.length}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              {galleryItems.map(({ event, photo, index }, position) => (
                <button
                  key={`${event.id}-${photo.id}`}
                  type="button"
                  className={`gallery-image gallery-image-${position + 1}`}
                  onClick={() => onOpenPhoto(event, index)}
                  aria-label={`Open photo ${index + 1} from ${event.title}`}
                >
                  <Image src={photo.url} alt={photo.alt || `${event.title} — moment ${index + 1}`} fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" unoptimized loading={position > 1 ? "lazy" : "eager"} />
                  <span className="gallery-image-overlay">
                    <span className="mono">{countPhotos(index + 1)} / {countPhotos(event.photos.length)}</span>
                    <ArrowUpRight size={17} />
                  </span>
                </button>
              ))}
            </motion.div>
          </AnimatePresence>
        ) : (
          <p className="empty-gallery">No published photographs for this date. Choose a marked date to explore a story.</p>
        )}
      </div>
    </section>
  );
}
