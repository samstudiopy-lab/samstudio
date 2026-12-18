"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowUpRight, Camera, CircleCheck, Clock3, Images, Plus } from "lucide-react";
import type { EventRecord } from "@/types/content";

export function DashboardOverview() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [activity, setActivity] = useState<Array<{
    id: string;
    action: string;
    collection: string;
    entityId: string;
    createdAt: string;
  }>>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void Promise.all([
      fetch("/api/admin/events", { cache: "no-store" }),
      fetch("/api/admin/activity", { cache: "no-store" })
    ])
      .then(async ([eventsResponse, activityResponse]) => {
        const [eventsResult, activityResult] = await Promise.all([
          eventsResponse.json() as Promise<{ events?: EventRecord[]; error?: string }>,
          activityResponse.json() as Promise<{
            activity?: Array<{ id: string; action: string; collection: string; entityId: string; createdAt: string }>;
            error?: string;
          }>
        ]);
        if (!eventsResponse.ok || !eventsResult.events) {
          throw new Error(eventsResult.error ?? "Could not load dashboard events.");
        }
        if (!activityResponse.ok || !activityResult.activity) {
          throw new Error(activityResult.error ?? "Could not load administrative activity.");
        }
        if (active) {
          setEvents(eventsResult.events);
          setActivity(activityResult.activity);
        }
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(error instanceof Error ? error.message : "Could not load dashboard data.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, []);

  const published = events.filter((event) => event.status === "published").length;
  const drafts = events.filter((event) => event.status === "draft").length;
  const archived = events.filter((event) => event.status === "archived").length;
  const totalPhotos = events.reduce((total, event) => total + event.photos.length, 0);

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">SAM STUDIO / MANAGEMENT</p>
          <h1>Good to see you.</h1>
          <p className="admin-page-intro">A quiet overview of everything you’ve captured and shared.</p>
        </div>
        <Link className="admin-button admin-button-primary" href="/admin/events/create">
          <Plus size={16} /> New event
        </Link>
      </header>
      {errorMessage && <p className="admin-error" role="alert">{errorMessage}</p>}
      {isLoading ? (
        <div className="admin-table-loading" role="status">Loading studio overview…</div>
      ) : (
        <>
          <div className="admin-stat-grid">
            <article className="admin-stat-card"><span>ALL EVENTS</span><strong>{events.length}</strong><Camera size={17} /></article>
            <article className="admin-stat-card"><span>PUBLISHED</span><strong>{published}</strong><CircleCheck size={17} /></article>
            <article className="admin-stat-card"><span>IN PROGRESS</span><strong>{drafts}</strong><Clock3 size={17} /></article>
            <article className="admin-stat-card"><span>PHOTOGRAPHS</span><strong>{totalPhotos}</strong><Images size={17} /></article>
          </div>
          <section className="admin-panel admin-recent-panel">
            <div className="admin-panel-heading">
              <div><p className="admin-eyebrow">RECENTLY TOUCHED</p><h2>Latest events</h2></div>
              <Link className="admin-table-link" href="/admin/events">All events <ArrowUpRight size={14} /></Link>
            </div>
            {events.length === 0 ? (
              <div className="admin-empty-state">
                <Camera size={21} />
                <h2>Your event archive is ready.</h2>
                <p>Create the first event to begin filling the public gallery.</p>
                <Link className="admin-button admin-button-primary" href="/admin/events/create"><Plus size={15} /> Create an event</Link>
              </div>
            ) : (
              <div className="admin-recent-list">
                {events.slice(0, 6).map((event) => (
                  <Link href={`/admin/events/${encodeURIComponent(event.id)}`} className="admin-recent-item" key={event.id}>
                    <div className="admin-event-thumb">
                      {event.coverPhoto && <Image src={event.coverPhoto} alt="" fill sizes="64px" unoptimized />}
                    </div>
                    <div><strong>{event.title}</strong><span>{event.eventDate} · {event.photos.length} photographs</span></div>
                    <span className={`admin-table-status is-${event.status}`}>{event.status}</span>
                  </Link>
                ))}
              </div>
            )}
          </section>
          <section className="admin-panel admin-activity-panel">
            <div className="admin-panel-heading">
              <div><p className="admin-eyebrow">STUDIO LOG</p><h2>Recent activity</h2></div>
            </div>
            {activity.length === 0 ? (
              <p className="admin-muted-note">Administrative updates will appear here.</p>
            ) : (
              <div className="admin-activity-list">
                {activity.slice(0, 7).map((item) => (
                  <div className="admin-activity-item" key={item.id}>
                    <span className="admin-activity-dot" />
                    <strong>{item.action.replace(/-/g, " ")}</strong>
                    <span>{item.collection} · {item.entityId}</span>
                    <time>{item.createdAt ? new Date(item.createdAt).toLocaleString() : "Just now"}</time>
                  </div>
                ))}
              </div>
            )}
          </section>
          <p className="admin-muted-note">{archived} archived event{archived === 1 ? "" : "s"} · Content is saved to Firestore.</p>
        </>
      )}
    </div>
  );
}
