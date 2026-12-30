"use client";

import { useEffect, useMemo, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  Timestamp,
  where
} from "firebase/firestore";
import { getFirebaseShowcaseClient, hasFirebaseConfig } from "@/lib/firebase";
import { MOCK_EVENTS } from "@/lib/mockEvents";
import type {
  EventDocument,
  EventPhoto,
  EventsIndexResult,
  SyncState
} from "@/types/event";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(
  record: Record<string, unknown>,
  key: string,
  fallback = ""
): string {
  const val = record[key];
  return typeof val === "string" ? val : fallback;
}

function readNumber(
  record: Record<string, unknown>,
  key: string,
  fallback: number
): number {
  const val = record[key];
  return typeof val === "number" && Number.isFinite(val) ? val : fallback;
}

function readIsoDate(value: unknown, fallback: string): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === "string" && value.length > 0) {
    return value;
  }
  return fallback;
}

function normalizePhotos(
  rawPhotos: unknown,
  eventTitle: string
): EventPhoto[] {
  if (!Array.isArray(rawPhotos)) return [];

  const normalized: EventPhoto[] = [];

  for (let idx = 0; idx < rawPhotos.length && normalized.length < 10; idx += 1) {
    const item = rawPhotos[idx];

    if (typeof item === "string" && item.startsWith("http")) {
      normalized.push({
        id: `photo-${idx + 1}`,
        url: item,
        alt: `${eventTitle} — Frame ${String(idx + 1).padStart(2, "0")}`,
        width: 1600,
        height: 1067,
        sortOrder: idx
      });
      continue;
    }

    if (isRecord(item)) {
      const url = readString(item, "url");
      if (!url) continue;

      normalized.push({
        id: readString(item, "id", `photo-${idx + 1}`),
        url,
        alt: readString(
          item,
          "alt",
          `${eventTitle} — Frame ${String(idx + 1).padStart(2, "0")}`
        ),
        width: readNumber(item, "width", 1600),
        height: readNumber(item, "height", 1067),
        sortOrder: readNumber(item, "sortOrder", idx),
        caption: typeof item.caption === "string" ? item.caption : undefined
      });
    }
  }

  return normalized.sort((a, b) => a.sortOrder - b.sortOrder);
}

function normalizeEventDocument(
  id: string,
  raw: unknown
): EventDocument | null {
  if (!isRecord(raw)) return null;

  const status = readString(raw, "status", "published");
  if (status !== "published") return null;

  const eventDate = readString(raw, "eventDate");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) return null;

  const title = readString(raw, "title", "Untitled Event");
  const photos = normalizePhotos(raw.photos, title);
  if (photos.length === 0) return null;

  const nowIso = new Date().toISOString();
  const createdAt = readIsoDate(raw.createdAt, nowIso);
  const updatedAt = readIsoDate(raw.updatedAt, createdAt);
  const coverPhoto = readString(raw, "coverPhoto") || photos[0].url;

  return {
    id,
    title,
    description: readString(raw, "description"),
    eventDate,
    eventTime: readString(raw, "eventTime"),
    location: readString(raw, "location", "Studio Archive"),
    coordinates:
      typeof raw.coordinates === "string" ? raw.coordinates : undefined,
    category: (
      readString(raw, "category") ||
      readString(raw, "categoryId", "ARCHIVE")
    ).toUpperCase(),
    photos,
    coverPhoto,
    isFeaturedInHero: raw.isFeaturedInHero === true,
    status: "published",
    createdAt,
    updatedAt
  };
}

function buildDateIndex(events: EventDocument[]): Map<string, EventDocument[]> {
  const index = new Map<string, EventDocument[]>();
  for (const event of events) {
    const existing = index.get(event.eventDate);
    if (existing) {
      existing.push(event);
    } else {
      index.set(event.eventDate, [event]);
    }
  }
  return index;
}

export function useEvents(): EventsIndexResult {
  const hasConfig = hasFirebaseConfig();
  const [events, setEvents] = useState<EventDocument[]>(() =>
    hasConfig ? [] : MOCK_EVENTS
  );
  const [syncState, setSyncState] = useState<SyncState>(() =>
    hasConfig ? "connecting" : "mock"
  );
  const [isLoading, setIsLoading] = useState<boolean>(() => hasConfig);
  const [error, setError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(() =>
    hasConfig ? null : new Date().toISOString()
  );

  useEffect(() => {
    const client = getFirebaseShowcaseClient();
    if (!client) {
      return undefined;
    }

    const eventsQuery = query(
      collection(client.db, "events"),
      where("status", "==", "published")
    );

    const unsubscribe = onSnapshot(
      eventsQuery,
      (snapshot) => {
        const parsed: EventDocument[] = [];
        snapshot.forEach((docSnap) => {
          const normalized = normalizeEventDocument(docSnap.id, docSnap.data());
          if (normalized) {
            parsed.push(normalized);
          }
        });

        parsed.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

        setEvents(parsed);
        setSyncState("live");
        setIsLoading(false);
        setError(null);
        setLastSyncedAt(new Date().toISOString());
      },
      (snapshotError) => {
        setError(snapshotError.message);
        setSyncState("error");
        setIsLoading(false);
        setEvents((current) => (current.length > 0 ? current : MOCK_EVENTS));
      }
    );

    return () => {
      unsubscribe();
    };
  }, []);

  const eventsByDate = useMemo(() => buildDateIndex(events), [events]);

  const availableDates = useMemo(
    () => Array.from(eventsByDate.keys()).sort((a, b) => b.localeCompare(a)),
    [eventsByDate]
  );

  const featuredEvent = useMemo(() => {
    if (events.length === 0) return null;
    return events.find((evt) => evt.isFeaturedInHero) ?? events[0];
  }, [events]);

  return {
    events,
    eventsByDate,
    featuredEvent,
    availableDates,
    syncState,
    isLoading,
    error,
    lastSyncedAt
  };
}
