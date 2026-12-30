"use client";

import { useEffect, useState } from "react";
import { EventEditor } from "@/components/admin/event-editor";
import type { EventRecord } from "@/types/content";

export function EventEditorPage({ eventId }: { eventId: string }) {
  const [event, setEvent] = useState<EventRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    void fetch(`/api/admin/events/${encodeURIComponent(eventId)}`, { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json() as { event?: EventRecord; error?: string };
        if (!response.ok || !result.event) throw new Error(result.error ?? "Could not load event.");
        if (active) setEvent(result.event);
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(error instanceof Error ? error.message : "Could not load event.");
      });
    return () => { active = false; };
  }, [eventId]);

  if (errorMessage) return <p className="admin-error" role="alert">{errorMessage}</p>;
  if (!event) return <p className="admin-table-loading" role="status">Loading event…</p>;
  return <EventEditor initialEvent={event} />;
}
