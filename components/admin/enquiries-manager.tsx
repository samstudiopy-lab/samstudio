"use client";

import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import { Calendar, Clock, Mail, MapPin, Phone, Trash2 } from "lucide-react";
import type { ContactInquiryRecord, InquiryStatus } from "@/types/content";

function formatReceivedAt(iso: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return format(date, "dd MMM yyyy, hh:mm a");
}

const STATUS_OPTIONS: InquiryStatus[] = ["new", "contacted", "booked", "archived"];

export function EnquiriesManager() {
  const [items, setItems] = useState<ContactInquiryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadEnquiries = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/enquiries", { cache: "no-store" });
      const data = await response.json() as { items?: ContactInquiryRecord[]; error?: string };
      if (!response.ok || !data.items) {
        throw new Error(data.error ?? "Could not load enquiries.");
      }
      setItems(data.items);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load enquiries.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void fetch("/api/admin/enquiries", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json() as { items?: ContactInquiryRecord[]; error?: string };
        if (!response.ok || !data.items) {
          throw new Error(data.error ?? "Could not load enquiries.");
        }
        if (active) setItems(data.items);
      })
      .catch((error) => {
        if (active) {
          setMessage(error instanceof Error ? error.message : "Could not load enquiries.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleStatusChange(id: string, status: InquiryStatus) {
    setMessage("");
    try {
      const response = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status })
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not update status.");
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update status.");
    }
  }

  async function handleDelete(id: string) {
    setMessage("");
    try {
      const response = await fetch("/api/admin/enquiries", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not delete enquiry.");
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not delete enquiry.");
    }
  }

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Client Enquiries</h1>
          <p>Review wedding and event booking requests submitted from the website.</p>
        </div>
        <button type="button" className="admin-btn-secondary" onClick={() => void loadEnquiries()}>
          Refresh
        </button>
      </div>

      {message && <p className="admin-error">{message}</p>}

      {isLoading ? (
        <div className="admin-card">Loading enquiries...</div>
      ) : items.length === 0 ? (
        <div className="admin-card">No client enquiries received yet.</div>
      ) : (
        <div className="grid gap-4">
          {items.map((item) => (
            <div key={item.id} className="admin-card">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl text-[#F8F6F1]">{item.name}</h2>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#b5b0a8]">
                    {item.phone && (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone size={13} className="text-[#C5A477]" /> {item.phone}
                      </span>
                    )}
                    {item.email && (
                      <span className="inline-flex items-center gap-1.5">
                        <Mail size={13} className="text-[#C5A477]" /> {item.email}
                      </span>
                    )}
                    {item.eventDate && (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar size={13} className="text-[#C5A477]" /> {item.eventDate}
                      </span>
                    )}
                    {item.eventLocation && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={13} className="text-[#C5A477]" /> {item.eventLocation}
                      </span>
                    )}
                    {item.createdAt && formatReceivedAt(item.createdAt) && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={13} className="text-[#C5A477]" /> Received: {formatReceivedAt(item.createdAt)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Status for ${item.name}`}
                    value={item.status}
                    onChange={(e) => void handleStatusChange(item.id, e.target.value as InquiryStatus)}
                    className="rounded border border-white/20 bg-[#121212] px-3 py-1.5 text-xs uppercase tracking-wider text-[#F8F6F1]"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="admin-btn-danger"
                    onClick={() => void handleDelete(item.id)}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>

              {(item.eventType || item.interestedPackage) && (
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {item.eventType && (
                    <span className="rounded border border-[#C5A477]/40 px-2.5 py-0.5 text-[#C5A477]">
                      {item.eventType}
                    </span>
                  )}
                  {item.interestedPackage && (
                    <span className="rounded border border-white/15 px-2.5 py-0.5 text-[#d6d0c6]">
                      Package: {item.interestedPackage}
                    </span>
                  )}
                </div>
              )}

              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#d6d0c6]">
                {item.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
