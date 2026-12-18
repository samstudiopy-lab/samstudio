"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ExternalLink, Search, Trash2 } from "lucide-react";
import type { EventRecord, PhotoAsset } from "@/types/content";

interface GalleryImage {
  event: EventRecord;
  photo: PhotoAsset;
}

export function GalleryManager() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [search, setSearch] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [deletingKey, setDeletingKey] = useState("");

  const loadEvents = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/events", { cache: "no-store" });
      const result = await response.json() as { events?: EventRecord[]; error?: string };
      if (!response.ok || !result.events) throw new Error(result.error ?? "Could not load gallery media.");
      setEvents(result.events);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not load gallery media.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void fetch("/api/admin/events", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json() as { events?: EventRecord[]; error?: string };
        if (!response.ok || !result.events) throw new Error(result.error ?? "Could not load gallery media.");
        if (active) setEvents(result.events);
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(error instanceof Error ? error.message : "Could not load gallery media.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, []);

  const images = useMemo<GalleryImage[]>(() => events.flatMap((event) =>
    event.photos.map((photo) => ({ event, photo }))
  ).filter(({ event, photo }) =>
    `${event.title} ${event.categoryId} ${photo.alt}`.toLowerCase().includes(search.trim().toLowerCase())
  ), [events, search]);

  async function removeImage({ event, photo }: GalleryImage) {
    if (!window.confirm(`Remove this photograph from "${event.title}" and delete its stored file?`)) return;
    setDeletingKey(photo.objectKey);
    setErrorMessage("");
    try {
      const remainingPhotos = event.photos
        .filter((image) => image.objectKey !== photo.objectKey)
        .map((image, index) => ({ ...image, sortOrder: index }));
      const status = event.status === "published" && remainingPhotos.length === 0
        ? "draft"
        : event.status;
      const cover = remainingPhotos.find((image) => image.objectKey === event.coverPhotoObjectKey)
        ?? remainingPhotos[0];
      const saveResponse = await fetch("/api/admin/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...event,
          photos: remainingPhotos,
          coverPhotoObjectKey: cover?.objectKey ?? "",
          status,
          isFeaturedInHero: status === "published" && event.isFeaturedInHero
        })
      });
      const saveResult = await saveResponse.json() as { error?: string };
      if (!saveResponse.ok) throw new Error(saveResult.error ?? "Could not update event media.");

      const deleteResponse = await fetch("/api/uploads/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ objectKey: photo.objectKey })
      });
      if (!deleteResponse.ok) {
        const deleteResult = await deleteResponse.json() as { error?: string };
        throw new Error(`Image metadata was removed, but the storage object remains: ${deleteResult.error ?? "delete failed"}`);
      }
      await loadEvents();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not delete photograph.");
    } finally {
      setDeletingKey("");
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">CLOUDFLARE R2 MEDIA</p>
          <h1>Gallery</h1>
          <p className="admin-page-intro">Browse photographs by event and safely manage stored originals.</p>
        </div>
        <label className="admin-search-field">
          <Search size={16} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title or category" />
        </label>
      </header>
      {errorMessage && <p className="admin-error" role="alert">{errorMessage}</p>}
      {isLoading ? <p className="admin-table-loading">Loading photographs…</p> : images.length === 0 ? (
        <div className="admin-panel admin-empty-state"><h2>No photographs found.</h2><p>Uploaded event photographs will appear here.</p></div>
      ) : (
        <div className="admin-gallery-grid">
          {images.map(({ event, photo }) => (
            <article className="admin-gallery-card" key={`${event.id}-${photo.id}`}>
              <div className="admin-gallery-image">
                <Image src={photo.url} alt={photo.alt} fill sizes="(max-width: 700px) 50vw, (max-width: 1200px) 33vw, 25vw" unoptimized />
                {event.coverPhotoObjectKey === photo.objectKey && <span className="admin-cover-badge">COVER</span>}
              </div>
              <div className="admin-gallery-caption">
                <div><strong>{event.title}</strong><span>{photo.alt} · {photo.width} × {photo.height}</span></div>
                <a className="admin-table-icon" href={photo.url} target="_blank" rel="noreferrer" aria-label="Open original image"><ExternalLink size={14} /></a>
                <button className="admin-table-icon is-danger" disabled={deletingKey === photo.objectKey} onClick={() => void removeImage({ event, photo })} aria-label="Delete photograph">
                  <Trash2 size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
