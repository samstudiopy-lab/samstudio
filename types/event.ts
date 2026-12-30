export type EventStatus = "draft" | "published" | "archived";

export type SyncState = "connecting" | "live" | "mock" | "error";

export type ThemeMode = "dark" | "light";

export interface EventPhoto {
  id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
  sortOrder: number;
  caption?: string;
}

export interface EventDocument {
  id: string;
  title: string;
  description: string;
  /** Normalized ISO date key in YYYY-MM-DD format for O(1) archive indexing. */
  eventDate: string;
  /** Optional formatted time or time range (e.g., "18:30 IST"). */
  eventTime: string;
  location: string;
  coordinates?: string;
  category: string;
  photos: EventPhoto[];
  coverPhoto: string;
  isFeaturedInHero: boolean;
  status: EventStatus;
  createdAt: string;
  updatedAt: string;
}

export interface EventsIndexResult {
  events: EventDocument[];
  eventsByDate: Map<string, EventDocument[]>;
  featuredEvent: EventDocument | null;
  availableDates: string[];
  syncState: SyncState;
  isLoading: boolean;
  error: string | null;
  lastSyncedAt: string | null;
}
