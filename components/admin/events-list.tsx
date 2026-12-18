"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowDownUp, Plus, Search, Trash2 } from "lucide-react";
import type { EventRecord } from "@/types/content";

const pageSize = 20;

export function EventsList() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadEvents = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/events", { cache: "no-store" });
      const result = await response.json() as { events?: EventRecord[]; error?: string };
      if (!response.ok || !result.events) {
        throw new Error(result.error ?? "Could not load events.");
      }
      setEvents(result.events);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not load events.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void fetch("/api/admin/events", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json() as { events?: EventRecord[]; error?: string };
        if (!response.ok || !result.events) throw new Error(result.error ?? "Could not load events.");
        if (active) setEvents(result.events);
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(error instanceof Error ? error.message : "Could not load events.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, []);

  const categories = useMemo(
    () => [...new Set(events.map((event) => event.categoryId).filter(Boolean))].sort(),
    [events]
  );
  const filteredEvents = useMemo(() => {
    const term = search.trim().toLowerCase();
    return events.filter((event) =>
      (statusFilter === "all" || event.status === statusFilter) &&
      (categoryFilter === "all" || event.categoryId === categoryFilter) &&
      (!dateFilter || event.eventDate === dateFilter) &&
      (!term || `${event.title} ${event.location} ${event.description}`.toLowerCase().includes(term))
    );
  }, [categoryFilter, dateFilter, events, search, statusFilter]);
  const visibleEvents = filteredEvents.slice(page * pageSize, (page + 1) * pageSize);
  const pageCount = Math.max(1, Math.ceil(filteredEvents.length / pageSize));

  async function updateStatus(event: EventRecord, status: EventRecord["status"]) {
    setErrorMessage("");
    try {
      const response = await fetch("/api/admin/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...event,
          status,
          isFeaturedInHero: status === "published" && event.isFeaturedInHero
        })
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not update event status.");
      await loadEvents();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not update event status.");
    }
  }

  async function deleteEvent(event: EventRecord) {
    if (!window.confirm(`Permanently delete "${event.title}" and its stored photographs?`)) return;
    setErrorMessage("");
    try {
      const response = await fetch(`/api/admin/events/${encodeURIComponent(event.id)}`, { method: "DELETE" });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not delete the event.");
      await loadEvents();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not delete the event.");
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">YOUR STORIES, SAFELY KEPT</p>
          <h1>Events</h1>
          <p className="admin-page-intro">Create, edit and publish the photographs that make up the archive.</p>
        </div>
        <Link className="admin-button admin-button-primary" href="/admin/events/create">
          <Plus size={16} /> Create event
        </Link>
      </header>

      {errorMessage && <p className="admin-error" role="alert">{errorMessage}</p>}

      <section className="admin-panel">
        <div className="admin-filter-row">
          <label className="admin-search-field">
            <Search size={16} />
            <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(0); }} placeholder="Search events" />
          </label>
          <label className="admin-filter">
            <span>Status</span>
            <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(0); }}>
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </label>
          <label className="admin-filter">
            <span>Category</span>
            <select value={categoryFilter} onChange={(event) => { setCategoryFilter(event.target.value); setPage(0); }}>
              <option value="all">All categories</option>
              {categories.map((category) => <option value={category} key={category}>{category}</option>)}
            </select>
          </label>
          <label className="admin-filter">
            <span>Event date</span>
            <input type="date" value={dateFilter} onChange={(event) => { setDateFilter(event.target.value); setPage(0); }} />
          </label>
        </div>

        {isLoading ? (
          <div className="admin-table-loading" role="status">Loading your events…</div>
        ) : visibleEvents.length === 0 ? (
          <div className="admin-empty-state">
            <ArrowDownUp size={21} />
            <h2>No events match those filters.</h2>
            <p>Create a new event or adjust the search above.</p>
          </div>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Event</th><th>Date</th><th>Category</th><th>Photographs</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleEvents.map((event) => (
                  <tr key={event.id}>
                    <td>
                      <div className="admin-event-cell">
                        <div className="admin-event-thumb">
                          {event.coverPhoto && <Image src={event.coverPhoto} alt="" fill sizes="64px" unoptimized />}
                        </div>
                        <span><strong>{event.title}</strong>{event.isFeaturedInHero && <small>PINNED HERO</small>}</span>
                      </div>
                    </td>
                    <td>{event.eventDate}</td>
                    <td>{event.categoryId || "—"}</td>
                    <td>{event.photos.length}</td>
                    <td><span className={`admin-table-status is-${event.status}`}>{event.status}</span></td>
                    <td>
                      <div className="admin-row-actions">
                        <Link className="admin-table-link" href={`/admin/events/${encodeURIComponent(event.id)}`}>Edit</Link>
                        {event.status === "published" ? (
                          <button className="admin-table-link" onClick={() => void updateStatus(event, "draft")}>Unpublish</button>
                        ) : (
                          <button className="admin-table-link" onClick={() => void updateStatus(event, "published")}>Publish</button>
                        )}
                        <button className="admin-table-icon is-danger" aria-label={`Delete ${event.title}`} onClick={() => void deleteEvent(event)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <footer className="admin-pagination">
          <span>{filteredEvents.length} {filteredEvents.length === 1 ? "event" : "events"}</span>
          <div>
            <button disabled={page === 0} onClick={() => setPage((current) => current - 1)}>Previous</button>
            <span>{page + 1} / {pageCount}</span>
            <button disabled={page + 1 >= pageCount} onClick={() => setPage((current) => current + 1)}>Next</button>
          </div>
        </footer>
      </section>
    </div>
  );
}
