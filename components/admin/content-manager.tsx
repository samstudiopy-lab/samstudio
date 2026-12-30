"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Check, ImagePlus, LoaderCircle, Pencil, Plus, Trash2, X } from "lucide-react";

export type ContentKind =
  | "categories"
  | "services"
  | "packages"
  | "testimonials"
  | "films"
  | "faqs"
  | "siteSettings";

interface ContentItem {
  id: string;
  [key: string]: unknown;
}

interface ContentField {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "url" | "checkbox" | "lines" | "email";
  required?: boolean;
  min?: number;
  max?: number;
}

const fieldDefinitions: Record<ContentKind, ContentField[]> = {
  categories: [
    { name: "name", label: "Category name", type: "text", required: true },
    { name: "slug", label: "URL slug", type: "text", required: true },
    { name: "sortOrder", label: "Display order", type: "number", required: true },
    { name: "isPublished", label: "Visible on the public site", type: "checkbox" }
  ],
  services: [
    { name: "title", label: "Service title", type: "text", required: true },
    { name: "description", label: "Description", type: "textarea" },
    { name: "coverImage", label: "Cover image URL", type: "url" },
    { name: "sortOrder", label: "Display order", type: "number", required: true },
    { name: "isPublished", label: "Visible on the public site", type: "checkbox" }
  ],
  packages: [
    { name: "title", label: "Package name", type: "text", required: true },
    { name: "description", label: "Description", type: "textarea" },
    { name: "price", label: "Price (enter the approved business price)", type: "text" },
    { name: "coverImage", label: "Package preview image URL (optional)", type: "url" },
    { name: "includedServices", label: "Included services (one per line)", type: "lines" },
    { name: "sortOrder", label: "Display order", type: "number", required: true },
    { name: "isPublished", label: "Visible on the public site", type: "checkbox" }
  ],
  testimonials: [
    { name: "clientName", label: "Client name", type: "text", required: true },
    { name: "quote", label: "Review", type: "textarea", required: true },
    { name: "eventType", label: "Event or service", type: "text" },
    { name: "rating", label: "Rating (1-5)", type: "number", min: 1, max: 5, required: true },
    { name: "photoUrl", label: "Couple / wedding photo URL", type: "url" },
    { name: "videoUrl", label: "Video testimonial URL (optional)", type: "url" },
    { name: "sortOrder", label: "Display order", type: "number", required: true },
    { name: "isPublished", label: "Visible on the public site", type: "checkbox" }
  ],
  films: [
    { name: "title", label: "Film title", type: "text", required: true },
    { name: "coupleNames", label: "Couple names", type: "text" },
    { name: "category", label: "Category (e.g. Wedding Film, Documentary)", type: "text" },
    { name: "youtubeUrl", label: "YouTube or video URL", type: "url" },
    { name: "thumbnailUrl", label: "Cover thumbnail URL", type: "url" },
    { name: "duration", label: "Duration (e.g. 04:32)", type: "text" },
    { name: "sortOrder", label: "Display order", type: "number", required: true },
    { name: "isPublished", label: "Visible on the public site", type: "checkbox" }
  ],
  faqs: [
    { name: "question", label: "Question", type: "text", required: true },
    { name: "answer", label: "Answer", type: "textarea", required: true },
    { name: "sortOrder", label: "Display order", type: "number", required: true },
    { name: "isPublished", label: "Visible on the public site", type: "checkbox" }
  ],
  siteSettings: [
    { name: "studioName", label: "Studio name", type: "text", required: true },
    { name: "heroHeadline", label: "Hero headline", type: "text", required: true },
    { name: "introduction", label: "Studio introduction", type: "textarea" },
    { name: "phone", label: "Phone number", type: "text" },
    { name: "whatsapp", label: "WhatsApp number (with country code)", type: "text" },
    { name: "email", label: "Email address", type: "email" },
    { name: "address", label: "Studio address", type: "textarea" },
    { name: "googleMapsUrl", label: "Google Maps URL", type: "url" },
    { name: "instagramUrl", label: "Instagram profile URL", type: "url" },
    { name: "youtubeUrl", label: "YouTube channel URL", type: "url" },
    { name: "defaultHeroImage", label: "Default hero image URL", type: "url" },
    { name: "portfolioHeroImages", label: "Portfolio hero section images", type: "lines" },
    { name: "statWeddings", label: "Stat: Weddings Captured (replace sample with verified total)", type: "text" },
    { name: "statCouples", label: "Stat: Happy Couples (replace sample with verified total)", type: "text" },
    { name: "statYears", label: "Stat: Years of Experience (replace sample with verified total)", type: "text" },
    { name: "statFilms", label: "Stat: Films Created (replace sample with verified total)", type: "text" }
  ]
};

const headings: Record<ContentKind, { title: string; subtitle: string }> = {
  categories: { title: "Categories", subtitle: "Organize the stories in your public portfolio." },
  services: { title: "Services", subtitle: "Describe the photography and film services you offer." },
  packages: { title: "Packages", subtitle: "Manage approved packages without inventing public prices." },
  testimonials: { title: "Testimonials", subtitle: "Publish real client reviews with their permission." },
  films: { title: "Cinematic Films", subtitle: "Manage wedding films, documentary highlights, and YouTube links." },
  faqs: { title: "FAQs", subtitle: "Answer common booking, delivery, and package questions." },
  siteSettings: { title: "Site settings", subtitle: "Update banners, statistics, social links, and studio contact details." }
};

function getDefaultValues(kind: ContentKind): Record<string, string | boolean> {
  return Object.fromEntries(fieldDefinitions[kind].map((field) => [
    field.name,
    field.type === "checkbox" ? field.name === "isPublished" : field.type === "number" ? String(field.min ?? 0) : ""
  ]));
}

function displayValue(value: unknown): string {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "boolean") return value ? "Published" : "Hidden";
  if (typeof value === "string" || typeof value === "number") return String(value);
  return "";
}

export function ContentManager({ kind }: { kind: ContentKind }) {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [values, setValues] = useState<Record<string, string | boolean>>(() => getDefaultValues(kind));
  const [editingId, setEditingId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingBanners, setIsUploadingBanners] = useState(false);
  const [message, setMessage] = useState("");
  const fields = fieldDefinitions[kind];
  const heading = headings[kind];

  const loadItems = useCallback(async () => {
    try {
      const response = await fetch(`/api/admin/content/${kind}`, { cache: "no-store" });
      const result = await response.json() as { items?: ContentItem[]; error?: string };
      if (!response.ok || !result.items) throw new Error(result.error ?? `Could not load ${heading.title.toLowerCase()}.`);
      setItems(result.items);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load content.");
    } finally {
      setIsLoading(false);
    }
  }, [heading.title, kind]);

  useEffect(() => {
    let active = true;
    void fetch(`/api/admin/content/${kind}`, { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json() as { items?: ContentItem[]; error?: string };
        if (!response.ok || !result.items) {
          throw new Error(result.error ?? `Could not load ${heading.title.toLowerCase()}.`);
        }
        if (active) {
          setItems(result.items);
          if (kind === "siteSettings" && result.items.length > 0) {
            const existing = result.items[0];
            const nextValues = getDefaultValues(kind);
            for (const field of fields) {
              const value = existing[field.name];
              if (field.type === "checkbox") {
                nextValues[field.name] = value === true;
              } else if (field.type === "lines") {
                nextValues[field.name] = Array.isArray(value) ? value.join("\n") : "";
              } else {
                nextValues[field.name] = value === undefined || value === null ? "" : String(value);
              }
            }
            setValues(nextValues);
            setEditingId(existing.id);
          }
        }
      })
      .catch((error: unknown) => {
        if (active) setMessage(error instanceof Error ? error.message : "Could not load content.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [heading.title, kind]);

  function resetForm() {
    setEditingId("");
    setValues(getDefaultValues(kind));
    setMessage("");
  }

  function editItem(item: ContentItem) {
    const nextValues = getDefaultValues(kind);
    for (const field of fields) {
      const value = item[field.name];
      if (field.type === "checkbox") {
        nextValues[field.name] = value === true;
      } else if (field.type === "lines") {
        nextValues[field.name] = Array.isArray(value) ? value.join("\n") : "";
      } else {
        nextValues[field.name] = value === undefined || value === null ? "" : String(value);
      }
    }
    setValues(nextValues);
    setEditingId(item.id);
    setMessage("");
  }

  async function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsSaving(true);
    const payload: Record<string, string | boolean | number | string[]> = {};
    for (const field of fields) {
      const value = values[field.name];
      if (field.type === "number") {
        const numberValue = Number(value);
        if (
          !Number.isInteger(numberValue) ||
          numberValue < (field.min ?? 0) ||
          (field.max !== undefined && numberValue > field.max)
        ) {
          setMessage(field.max === undefined
            ? `${field.label} must be a whole number of at least ${field.min ?? 0}.`
            : `${field.label} must be a whole number between ${field.min ?? 0} and ${field.max}.`);
          setIsSaving(false);
          return;
        }
        payload[field.name] = numberValue;
      } else if (field.type === "checkbox") {
        payload[field.name] = value === true;
      } else if (field.type === "lines") {
        payload[field.name] = typeof value === "string"
          ? value.split("\n").map((line) => line.trim()).filter(Boolean)
          : [];
      } else {
        payload[field.name] = typeof value === "string" ? value.trim() : "";
      }
    }
    try {
      const response = await fetch(`/api/admin/content/${kind}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...(editingId ? { id: editingId } : {}), ...payload })
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not save this content.");
      resetForm();
      await loadItems();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save this content.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePortfolioHeroUpload(fileList: FileList | null) {
    if (!fileList || fileList.length === 0 || isUploadingBanners) return;
    setMessage("");
    setIsUploadingBanners(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(fileList)) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          throw new Error(`"${file.name}" must be a JPG, PNG, or WebP image.`);
        }
        if (file.size > 20 * 1024 * 1024) {
          throw new Error(`"${file.name}" exceeds the 20 MB limit.`);
        }
        const presignResponse = await fetch("/api/uploads/presign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eventId: "portfolio-hero",
            fileName: file.name,
            contentType: file.type,
            size: file.size
          })
        });
        const presignResult = (await presignResponse.json()) as {
          uploadUrl?: string;
          publicUrl?: string;
          error?: string;
        };
        if (!presignResponse.ok || !presignResult.uploadUrl || !presignResult.publicUrl) {
          throw new Error(presignResult.error ?? "Could not authorize image upload.");
        }
        const uploadResponse = await fetch(presignResult.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file
        });
        if (!uploadResponse.ok) {
          throw new Error(`Could not upload "${file.name}".`);
        }
        uploadedUrls.push(presignResult.publicUrl);
      }

      setValues((current) => {
        const existing = String(current.portfolioHeroImages ?? "")
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
        return {
          ...current,
          portfolioHeroImages: [...existing, ...uploadedUrls].join("\n")
        };
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not upload portfolio hero image.");
    } finally {
      setIsUploadingBanners(false);
    }
  }

  function removePortfolioHeroImage(urlToRemove: string) {
    setValues((current) => {
      const remaining = String(current.portfolioHeroImages ?? "")
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && line !== urlToRemove);
      return {
        ...current,
        portfolioHeroImages: remaining.join("\n")
      };
    });
  }

  async function deleteItem(item: ContentItem) {
    if (!window.confirm(`Delete "${displayValue(item.name ?? item.title ?? item.studioName ?? item.clientName)}"?`)) return;
    setMessage("");
    try {
      const response = await fetch(`/api/admin/content/${kind}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id })
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not delete this content.");
      await loadItems();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not delete this content.");
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">PUBLIC WEBSITE CONTENT</p>
          <h1>{heading.title}</h1>
          <p className="admin-page-intro">{heading.subtitle}</p>
        </div>
      </header>
      {message && <p className="admin-error" role="alert">{message}</p>}
      <div className="admin-content-layout">
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div><p className="admin-eyebrow">{editingId ? "UPDATE CONTENT" : "ADD CONTENT"}</p><h2>{editingId ? "Make an edit" : "New entry"}</h2></div>
            {editingId && <button className="admin-small-button" onClick={resetForm} aria-label="Cancel edit"><X size={15} /></button>}
          </div>
          <form className="admin-form admin-content-form" onSubmit={(event) => void saveItem(event)}>
            {fields.map((field) => (
              field.name === "portfolioHeroImages" ? (
                <div className="admin-field" key={field.name}>
                  <div className="admin-hero-banner-header">
                    <span>Portfolio Hero Section Images</span>
                    <label className={`admin-button admin-button-quiet admin-file-picker${isUploadingBanners ? " is-disabled" : ""}`}>
                      {isUploadingBanners ? <LoaderCircle size={15} className="spin" /> : <ImagePlus size={15} />}
                      {isUploadingBanners ? "Uploading…" : "Add Portfolio Hero Image"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        disabled={isUploadingBanners}
                        onChange={(event) => {
                          void handlePortfolioHeroUpload(event.target.files);
                          event.target.value = "";
                        }}
                      />
                    </label>
                  </div>

                  {(() => {
                    const heroUrls = String(values.portfolioHeroImages ?? "")
                      .split("\n")
                      .map((line) => line.trim())
                      .filter(Boolean);
                    return heroUrls.length > 0 ? (
                      <div className="admin-hero-banners-grid">
                        {heroUrls.map((url, index) => (
                          <div className="admin-hero-banner-card" key={`${url}-${index}`}>
                            <img src={url} alt={`Portfolio hero ${index + 1}`} />
                            <button
                              type="button"
                              className="admin-hero-banner-remove"
                              aria-label={`Remove portfolio hero image ${index + 1}`}
                              onClick={() => removePortfolioHeroImage(url)}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="admin-form-hint">No portfolio hero images added yet.</p>
                    );
                  })()}
                </div>
              ) : field.type === "checkbox" ? (
                <label className="admin-checkbox" key={field.name}>
                  <input
                    type="checkbox"
                    checked={values[field.name] === true}
                    onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.checked }))}
                  />
                  <span>{field.label}</span>
                </label>
              ) : (
                <label className="admin-field" key={field.name}>
                  {field.label}
                  {field.type === "textarea" || field.type === "lines" ? (
                    <textarea
                      rows={field.type === "lines" ? 5 : 4}
                      required={field.required}
                      value={String(values[field.name] ?? "")}
                      onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}
                    />
                  ) : (
                    <input
                      type={field.type}
                      min={field.type === "number" ? field.min ?? 0 : undefined}
                      max={field.type === "number" ? field.max : undefined}
                      required={field.required}
                      value={String(values[field.name] ?? "")}
                      onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}
                    />
                  )}
                </label>
              )
            ))}
            <button type="submit" className="admin-button admin-button-primary" disabled={isSaving}>
              {isSaving ? "Saving…" : editingId ? "Save changes" : "Add entry"} <Check size={15} />
            </button>
          </form>
        </section>
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div><p className="admin-eyebrow">SAVED CONTENT</p><h2>{items.length} {items.length === 1 ? "entry" : "entries"}</h2></div>
            {kind !== "siteSettings" && (
              <button className="admin-table-link" onClick={resetForm}><Plus size={14} /> Add new</button>
            )}
          </div>
          {isLoading ? <p className="admin-table-loading">Loading content…</p> : items.length === 0 ? (
            <div className="admin-empty-state">
              <p>No content added yet.</p>
            </div>
          ) : (
            <div className="admin-content-list">
              {items.map((item) => (
                <article className="admin-content-item" key={item.id}>
                  <div>
                    <strong>{displayValue(item.name ?? item.title ?? item.studioName ?? item.clientName) || item.id}</strong>
                    <span>{displayValue(item.description ?? item.address ?? item.slug ?? item.quote) || "Content entry"}</span>
                  </div>
                  <div className="admin-row-actions">
                    <button className="admin-table-icon" aria-label="Edit entry" onClick={() => editItem(item)}><Pencil size={14} /></button>
                    {kind !== "siteSettings" && (
                      <button className="admin-table-icon is-danger" aria-label="Delete entry" onClick={() => void deleteItem(item)}><Trash2 size={14} /></button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
