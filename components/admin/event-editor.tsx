"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ArrowDown, ArrowLeft, ArrowUp, Check, ChevronDown, ImagePlus, LoaderCircle, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { z } from "zod";
import type { CategoryRecord, EventRecord, PhotoAsset, PhotoContentType } from "@/types/content";
import { eventFormSchema } from "@/lib/validations/content";

type EventFormInput = z.input<typeof eventFormSchema>;
type EventFormValues = z.output<typeof eventFormSchema>;
type UploadAuthorization = {
  objectKey: string;
  uploadUrl: string;
  publicUrl: string;
};

const imageTypeToExtension: Record<PhotoContentType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
};
const maximumImageSize = 20 * 1024 * 1024;

function isPhotoContentType(value: string): value is PhotoContentType {
  return Object.prototype.hasOwnProperty.call(imageTypeToExtension, value);
}

function uploadWithProgress(
  uploadUrl: string,
  file: File,
  onProgress: (progress: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", uploadUrl);
    request.setRequestHeader("Content-Type", file.type);
    request.timeout = 120_000;
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) resolve();
      else reject(new Error(`Image upload failed with status ${request.status}.`));
    };
    request.onerror = () => reject(new Error(
      "The upload was blocked by the storage bucket's CORS policy. Allow PUT requests from this site's origin in the Cloudflare R2 bucket settings."
    ));
    request.ontimeout = () => reject(new Error("Image upload timed out. Please try again."));
    request.send(file);
  });
}

async function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  const imageBitmap = await createImageBitmap(file);
  const dimensions = { width: imageBitmap.width, height: imageBitmap.height };
  imageBitmap.close();
  return dimensions;
}

const HOURS_12 = Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, "0"));
const MINUTES_60 = Array.from({ length: 60 }, (_, index) => String(index).padStart(2, "0"));

function parseTimeParts(value: string): { hour: string; minute: string; period: "AM" | "PM" } {
  const trimmed = value.trim();
  const twelveHourMatch = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (twelveHourMatch) {
    const parsedHour = Math.min(12, Math.max(1, Number(twelveHourMatch[1])));
    return {
      hour: String(parsedHour).padStart(2, "0"),
      minute: twelveHourMatch[2],
      period: twelveHourMatch[3].toUpperCase() === "PM" ? "PM" : "AM"
    };
  }
  const twentyFourHourMatch = trimmed.match(/^(\d{1,2}):(\d{2})/);
  if (twentyFourHourMatch) {
    const hour24 = Number(twentyFourHourMatch[1]);
    const minute = twentyFourHourMatch[2];
    const period: "AM" | "PM" = hour24 >= 12 ? "PM" : "AM";
    const hour12 = hour24 % 12 || 12;
    return {
      hour: String(hour12).padStart(2, "0"),
      minute,
      period
    };
  }
  return { hour: "", minute: "", period: "AM" };
}

export function EventEditor({ initialEvent }: { initialEvent?: EventRecord }) {
  const router = useRouter();
  const [newPhotoKeys, setNewPhotoKeys] = useState<string[]>([]);
  const originalPhotoKeys = initialEvent?.photos.map((photo) => photo.objectKey) ?? [];
  const [eventId] = useState(() => initialEvent?.id ?? crypto.randomUUID());
  const [photos, setPhotos] = useState<PhotoAsset[]>(initialEvent?.photos ?? []);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadLabel, setUploadLabel] = useState("");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState("");
  const categoryDropdownRef = useRef<HTMLDivElement>(null);

  const form = useForm<EventFormInput, unknown, EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      id: initialEvent?.id ?? eventId,
      title: initialEvent?.title ?? "",
      description: initialEvent?.description ?? "",
      eventDate: initialEvent?.eventDate ?? "",
      eventTime: initialEvent?.eventTime ?? "",
      location: initialEvent?.location ?? "",
      categoryId: initialEvent?.categoryId ?? "",
      photos: initialEvent?.photos ?? [],
      coverPhotoObjectKey: initialEvent?.coverPhotoObjectKey ?? "",
      isFeaturedInHero: initialEvent?.isFeaturedInHero ?? false,
      status: initialEvent?.status ?? "draft"
    }
  });
  const coverPhotoObjectKey = useWatch({
    control: form.control,
    name: "coverPhotoObjectKey"
  });
  const eventStatus = useWatch({ control: form.control, name: "status" });
  const eventTimeValue = useWatch({ control: form.control, name: "eventTime" });
  const selectedCategoryId = useWatch({ control: form.control, name: "categoryId" });
  const selectedCategory = categories.find((category) => category.id === selectedCategoryId);
  const timeParts = parseTimeParts(eventTimeValue ?? "");

  useEffect(() => {
    if (!isCategoryMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(event.target as Node)
      ) {
        setIsCategoryMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsCategoryMenuOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCategoryMenuOpen]);

  async function handleCreateCategory() {
    const trimmedName = newCategoryName.trim();
    if (trimmedName.length < 2) {
      setCategoryError("Enter at least 2 characters.");
      return;
    }
    const slug = trimmedName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    if (slug.length < 2) {
      setCategoryError("Use letters or numbers in the category name.");
      return;
    }

    setCategoryError("");
    setIsSavingCategory(true);
    try {
      const response = await fetch("/api/admin/content/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          slug,
          sortOrder: categories.length,
          isPublished: true
        })
      });
      const result = (await response.json()) as { item?: CategoryRecord; error?: string };
      if (!response.ok || !result.item) {
        throw new Error(result.error ?? "Could not create category.");
      }
      setCategories((prev) => [...prev, result.item!]);
      form.setValue("categoryId", result.item.id, { shouldDirty: true, shouldValidate: true });
      setNewCategoryName("");
      setIsAddingCategory(false);
      setIsCategoryMenuOpen(false);
    } catch (error) {
      setCategoryError(error instanceof Error ? error.message : "Could not create category.");
    } finally {
      setIsSavingCategory(false);
    }
  }

  async function handleDeleteCategory(categoryId: string) {
    setCategoryError("");
    setDeletingCategoryId(categoryId);
    try {
      const response = await fetch("/api/admin/content/categories", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: categoryId })
      });
      const result = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) {
        throw new Error(result.error ?? "Could not delete category.");
      }
      setCategories((prev) => prev.filter((item) => item.id !== categoryId));
      if (selectedCategoryId === categoryId) {
        form.setValue("categoryId", "", { shouldDirty: true, shouldValidate: true });
      }
    } catch (error) {
      setCategoryError(error instanceof Error ? error.message : "Could not delete category.");
    } finally {
      setDeletingCategoryId(null);
    }
  }

  function updateEventTime(nextHour: string, nextMinute: string, nextPeriod: "AM" | "PM") {
    if (!nextHour) {
      form.setValue("eventTime", "", { shouldDirty: true, shouldValidate: true });
      return;
    }
    const safeMinute = nextMinute || "00";
    form.setValue("eventTime", `${nextHour}:${safeMinute} ${nextPeriod}`, {
      shouldDirty: true,
      shouldValidate: true
    });
  }

  useEffect(() => {
    let active = true;
    void fetch("/api/admin/content/categories")
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load event categories.");
        const result = await response.json() as { items: CategoryRecord[] };
        if (active) setCategories(result.items);
      })
      .catch((error: unknown) => {
        if (active) setMessage(error instanceof Error ? error.message : "Could not load categories.");
      })
      .finally(() => {
        if (active) setIsLoadingCategories(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function uploadPhoto(file: File, sortOrder: number): Promise<PhotoAsset> {
    if (!isPhotoContentType(file.type)) {
      throw new Error(`${file.name}: choose a JPG, PNG, or WebP image.`);
    }
    if (file.size > maximumImageSize) {
      throw new Error(`${file.name}: images must be 20 MB or smaller.`);
    }
    const dimensions = await getImageDimensions(file);
    setUploadLabel(file.name);
    setUploadProgress(0);
    const authorizationResponse = await fetch("/api/uploads/presign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventId,
        fileName: file.name,
        contentType: file.type,
        size: file.size
      })
    });
    const authorizationResult = await authorizationResponse.json() as
      | UploadAuthorization
      | { error?: string };
    if (!authorizationResponse.ok || !("uploadUrl" in authorizationResult)) {
      throw new Error("error" in authorizationResult
        ? authorizationResult.error ?? "Could not authorize the upload."
        : "Could not authorize the upload.");
    }
    await uploadWithProgress(authorizationResult.uploadUrl, file, setUploadProgress);
    return {
      id: crypto.randomUUID(),
      objectKey: authorizationResult.objectKey,
      url: authorizationResult.publicUrl,
      alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
      ...dimensions,
      sortOrder,
      contentType: file.type,
      size: file.size
    };
  }

  async function handleFileSelection(fileList: FileList | null) {
    if (!fileList || fileList.length === 0 || isUploading) return;
    setMessage("");
    const selectedFiles = Array.from(fileList);
    setIsUploading(true);
    try {
      for (const [index, file] of selectedFiles.entries()) {
        const photo = await uploadPhoto(file, photos.length + index);
        setNewPhotoKeys((current) => [...current, photo.objectKey]);
        setPhotos((current) => {
          const next = [...current, photo].map((item, index) => ({
            ...item,
            sortOrder: index
          }));
          form.setValue("photos", next, { shouldValidate: true });
          if (!form.getValues("coverPhotoObjectKey")) {
            form.setValue("coverPhotoObjectKey", photo.objectKey, { shouldValidate: true });
          }
          return next;
        });
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setIsUploading(false);
      setUploadLabel("");
    }
  }

  async function replacePhoto(photoToReplace: PhotoAsset, file: File | null) {
    if (!file || isUploading) return;
    setMessage("");
    setIsUploading(true);
    try {
      const replacement = await uploadPhoto(file, photoToReplace.sortOrder);
      setNewPhotoKeys((current) => [...current, replacement.objectKey]);
      if (newPhotoKeys.includes(photoToReplace.objectKey)) {
        const response = await fetch("/api/uploads/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ objectKey: photoToReplace.objectKey })
        });
        if (!response.ok) {
          const result = await response.json() as { error?: string };
          throw new Error(result.error ?? "Could not remove the replaced photograph.");
        }
        setNewPhotoKeys((current) => current.filter((key) => key !== photoToReplace.objectKey));
      }
      setPhotos((current) => {
        const next = current.map((item) =>
          item.objectKey === photoToReplace.objectKey ? replacement : item
        ).map((item, index) => ({ ...item, sortOrder: index }));
        form.setValue("photos", next, { shouldValidate: true });
        if (form.getValues("coverPhotoObjectKey") === photoToReplace.objectKey) {
          form.setValue("coverPhotoObjectKey", replacement.objectKey, { shouldValidate: true });
        }
        return next;
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not replace the photograph.");
    } finally {
      setIsUploading(false);
      setUploadLabel("");
    }
  }

  function handleDrop(event: React.DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    void handleFileSelection(event.dataTransfer.files);
  }

  async function removePhoto(photo: PhotoAsset) {
    setMessage("");
    if (newPhotoKeys.includes(photo.objectKey)) {
      try {
        const response = await fetch("/api/uploads/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ objectKey: photo.objectKey })
        });
        if (!response.ok) {
          const result = await response.json() as { error?: string };
          throw new Error(result.error ?? "Could not remove the uploaded photograph.");
        }
        setNewPhotoKeys((current) => current.filter((key) => key !== photo.objectKey));
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Could not remove the uploaded photograph.");
        return;
      }
    }
    setPhotos((current) => {
      const next = current
        .filter((item) => item.objectKey !== photo.objectKey)
        .map((item, index) => ({ ...item, sortOrder: index }));
      form.setValue("photos", next, { shouldValidate: true });
      if (form.getValues("coverPhotoObjectKey") === photo.objectKey) {
        form.setValue("coverPhotoObjectKey", next[0]?.objectKey ?? "", { shouldValidate: true });
      }
      return next;
    });
  }

  function movePhoto(photoIndex: number, direction: -1 | 1) {
    const targetIndex = photoIndex + direction;
    if (targetIndex < 0 || targetIndex >= photos.length) return;
    const next = [...photos];
    [next[photoIndex], next[targetIndex]] = [next[targetIndex], next[photoIndex]];
    const ordered = next.map((photo, index) => ({ ...photo, sortOrder: index }));
    setPhotos(ordered);
    form.setValue("photos", ordered, { shouldValidate: true });
  }

  async function onSubmit(values: EventFormValues) {
    setMessage("");
    setIsSaving(true);
    try {
      const response = await fetch("/api/admin/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, id: eventId, photos })
      });
      const result = await response.json() as { event?: EventRecord; error?: string };
      if (!response.ok || !result.event) {
        throw new Error(result.error ?? "Could not save this event.");
      }

      const retainedKeys = new Set(photos.map((photo) => photo.objectKey));
      const removedStoredKeys = originalPhotoKeys.filter((key) => !retainedKeys.has(key));
      for (const objectKey of removedStoredKeys) {
        const deleteResponse = await fetch("/api/uploads/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ objectKey })
        });
        if (!deleteResponse.ok) {
          setMessage("Event saved, but one removed photograph could not be deleted from storage. Check the media gallery.");
        }
      }
      router.replace("/admin/events");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save this event.");
    } finally {
      setIsSaving(false);
    }
  }

  async function cancelEditing() {
    setMessage("");
    for (const objectKey of newPhotoKeys) {
      const response = await fetch("/api/uploads/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ objectKey })
      });
      if (!response.ok) {
        setMessage("Some unsaved photographs could not be removed from storage.");
        return;
      }
    }
    router.push("/admin/events");
  }

  const fieldError = form.formState.errors;

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">EVENT ARCHIVE</p>
          <h1>{initialEvent ? "Edit event" : "Create an event"}</h1>
          <p className="admin-page-intro">Tell the story, choose the photographs, then publish when it’s ready.</p>
        </div>
        <button type="button" className="admin-button admin-button-quiet" onClick={() => void cancelEditing()}>
          <ArrowLeft size={15} /> Back to events
        </button>
      </header>

      {message && <p className="admin-error" role="alert">{message}</p>}

      <form className="event-editor" onSubmit={form.handleSubmit(onSubmit)}>
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div><p className="admin-eyebrow">01 / EVENT DETAILS</p><h2>The story</h2></div>
            <span className="admin-status-label">{eventStatus.toUpperCase()}</span>
          </div>
          <div className="admin-form-grid">
            <label className="admin-field admin-field-wide">
              Event title
              <input {...form.register("title")} placeholder="A name worth remembering" />
              {fieldError.title && <span className="field-error">{fieldError.title.message}</span>}
            </label>
            <label className="admin-field admin-field-wide">
              Description
              <textarea rows={4} {...form.register("description")} placeholder="A few words about the people and the day…" />
              {fieldError.description && <span className="field-error">{fieldError.description.message}</span>}
            </label>
            <label className="admin-field">
              Event date
              <input type="date" {...form.register("eventDate")} />
              {fieldError.eventDate && <span className="field-error">{fieldError.eventDate.message}</span>}
            </label>
            <div className="admin-field">
              <span className="admin-field-label">Event time</span>
              <div className="admin-time-picker">
                <select
                  aria-label="Event hour"
                  value={timeParts.hour}
                  onChange={(e) => updateEventTime(e.target.value, timeParts.minute, timeParts.period)}
                >
                  <option value="">HH</option>
                  {HOURS_12.map((hour) => (
                    <option key={hour} value={hour}>{hour}</option>
                  ))}
                </select>
                <select
                  aria-label="Event minute"
                  value={timeParts.minute}
                  disabled={!timeParts.hour}
                  onChange={(e) => updateEventTime(timeParts.hour, e.target.value, timeParts.period)}
                >
                  <option value="">MM</option>
                  {MINUTES_60.map((minute) => (
                    <option key={minute} value={minute}>{minute}</option>
                  ))}
                </select>
                <select
                  aria-label="Event AM or PM"
                  value={timeParts.period}
                  disabled={!timeParts.hour}
                  onChange={(e) =>
                    updateEventTime(timeParts.hour, timeParts.minute, e.target.value === "PM" ? "PM" : "AM")
                  }
                >
                  <option value="AM">AM</option>
                  <option value="PM">PM</option>
                </select>
              </div>
            </div>
            <label className="admin-field">
              Location
              <input {...form.register("location")} placeholder="City, venue" />
            </label>
            <div className="admin-field" ref={categoryDropdownRef}>
              <span className="admin-field-label">Category</span>
              <div className="admin-category-control">
                <div className="admin-category-dropdown">
                  <button
                    type="button"
                    className="admin-category-trigger"
                    aria-expanded={isCategoryMenuOpen}
                    aria-haspopup="listbox"
                    disabled={isLoadingCategories}
                    onClick={() => setIsCategoryMenuOpen((open) => !open)}
                  >
                    <span>
                      {isLoadingCategories
                        ? "Loading categories…"
                        : selectedCategory?.name ?? "Select a category"}
                    </span>
                    <ChevronDown size={15} />
                  </button>

                  {isCategoryMenuOpen && (
                    <div className="admin-category-menu" role="listbox" aria-label="Categories">
                      <button
                        type="button"
                        className={`admin-category-option${!selectedCategoryId ? " is-selected" : ""}`}
                        onClick={() => {
                          form.setValue("categoryId", "", { shouldDirty: true });
                          setIsCategoryMenuOpen(false);
                        }}
                      >
                        <span>No category</span>
                      </button>

                      {categories.map((category) => (
                        <div
                          key={category.id}
                          className={`admin-category-option-row${selectedCategoryId === category.id ? " is-selected" : ""}`}
                        >
                          <button
                            type="button"
                            className="admin-category-option-btn"
                            onClick={() => {
                              form.setValue("categoryId", category.id, { shouldDirty: true });
                              setIsCategoryMenuOpen(false);
                            }}
                          >
                            {category.name}
                          </button>
                          <button
                            type="button"
                            className="admin-category-remove-btn"
                            aria-label={`Remove ${category.name}`}
                            disabled={deletingCategoryId === category.id}
                            onClick={(event) => {
                              event.stopPropagation();
                              void handleDeleteCategory(category.id);
                            }}
                          >
                            {deletingCategoryId === category.id ? (
                              <LoaderCircle size={13} className="spin" />
                            ) : (
                              <Trash2 size={13} />
                            )}
                          </button>
                        </div>
                      ))}

                      {categories.length === 0 && (
                        <p className="admin-category-empty">No categories yet. Click + to add one.</p>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="admin-category-add-btn"
                  aria-label="Add category"
                  title="Add category"
                  onClick={() => {
                    setCategoryError("");
                    setIsCategoryMenuOpen(false);
                    setIsAddingCategory((open) => !open);
                  }}
                >
                  {isAddingCategory ? <X size={15} /> : <Plus size={15} />}
                </button>
              </div>

              {isAddingCategory && (
                <div className="admin-category-inline-add">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(event) => setNewCategoryName(event.target.value)}
                    placeholder="New category name"
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        void handleCreateCategory();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="admin-category-save-btn"
                    disabled={isSavingCategory}
                    onClick={() => void handleCreateCategory()}
                    aria-label="Save category"
                  >
                    {isSavingCategory ? <LoaderCircle size={14} className="spin" /> : <Check size={14} />}
                  </button>
                </div>
              )}

              {categoryError && <span className="field-error">{categoryError}</span>}
            </div>
            <label className="admin-field">
              Publication status
              <select {...form.register("status")}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </label>
            <label className="admin-checkbox">
              <input type="checkbox" {...form.register("isFeaturedInHero")} />
              <span>Pin this published event in the hero</span>
            </label>
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="admin-eyebrow">02 / PHOTOGRAPHY</p>
              <h2>Photographs <span className="admin-count">{String(photos.length).padStart(2, "0")}</span></h2>
            </div>
            <label className={`admin-button admin-button-quiet admin-file-picker${isUploading ? " is-disabled" : ""}`}>
              <ImagePlus size={16} /> Add photographs
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={isUploading}
                onChange={(event) => {
                  void handleFileSelection(event.target.files);
                  event.target.value = "";
                }}
              />
            </label>
          </div>
          <p className="admin-form-hint">JPG, PNG, or WebP. Maximum 20 MB each.</p>
          {isUploading && (
            <div className="admin-upload-progress" role="status">
              <LoaderCircle size={16} className="admin-spinner" />
              <span>{uploadLabel} · {uploadProgress}%</span>
              <progress max={100} value={uploadProgress} />
            </div>
          )}
          {fieldError.photos && <p className="field-error">{fieldError.photos.message}</p>}
          {photos.length === 0 ? (
            <label className="admin-dropzone" onDragOver={(event) => event.preventDefault()} onDrop={handleDrop}>
              <ImagePlus size={24} strokeWidth={1.3} />
              <span>Choose images to upload directly to Cloudflare R2</span>
              <span className="admin-form-hint">Your original photographs stay in object storage.</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(event) => {
                  void handleFileSelection(event.target.files);
                  event.target.value = "";
                }}
              />
            </label>
          ) : (
            <div className="admin-photo-grid">
              {photos.map((photo, index) => (
                <article className="admin-photo-card" key={photo.id}>
                  <div className="admin-photo-preview">
                    <Image src={photo.url} alt={photo.alt} fill sizes="(max-width: 700px) 50vw, 240px" unoptimized />
                    <span className="admin-photo-index">{String(index + 1).padStart(2, "0")}</span>
                    {coverPhotoObjectKey === photo.objectKey && (
                      <span className="admin-cover-badge"><Check size={12} /> COVER</span>
                    )}
                  </div>
                  <p className="admin-photo-name">{photo.alt}</p>
                  <div className="admin-photo-actions">
                    <button
                      type="button"
                      aria-label={`Set ${photo.alt} as cover`}
                      title="Set as cover"
                      className="admin-small-button"
                      onClick={() => form.setValue("coverPhotoObjectKey", photo.objectKey, { shouldValidate: true })}
                    >
                      <Check size={14} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${photo.alt} up`}
                      className="admin-small-button"
                      disabled={index === 0}
                      onClick={() => movePhoto(index, -1)}
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${photo.alt} down`}
                      className="admin-small-button"
                      disabled={index === photos.length - 1}
                      onClick={() => movePhoto(index, 1)}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <label
                      className="admin-small-button admin-photo-replace"
                      title={`Replace ${photo.alt}`}
                      aria-label={`Replace ${photo.alt}`}
                    >
                      <RefreshCw size={13} />
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={isUploading}
                        onChange={(event) => {
                          void replacePhoto(photo, event.target.files?.[0] ?? null);
                          event.target.value = "";
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      aria-label={`Remove ${photo.alt}`}
                      className="admin-small-button is-danger"
                      onClick={() => void removePhoto(photo)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
          {photos.length > 0 && (
            <label
              className="admin-dropzone admin-dropzone-compact"
              onDragOver={(event) => event.preventDefault()}
              onDrop={handleDrop}
            >
              <ImagePlus size={18} strokeWidth={1.3} />
              <span>Drop photographs here or choose files to add</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={isUploading}
                onChange={(event) => {
                  void handleFileSelection(event.target.files);
                  event.target.value = "";
                }}
              />
            </label>
          )}
          {fieldError.coverPhotoObjectKey && <p className="field-error">{fieldError.coverPhotoObjectKey.message}</p>}
        </section>

        <footer className="admin-form-footer">
          <span className="admin-form-hint">Draft events are hidden from the public site.</span>
          <div className="admin-form-actions">
            <button type="button" className="admin-button admin-button-quiet" onClick={() => void cancelEditing()}>
              Cancel
            </button>
            <button type="submit" className="admin-button admin-button-primary" disabled={isSaving || isUploading}>
              {isSaving ? "Saving…" : "Save event"} <Check size={15} />
            </button>
          </div>
        </footer>
      </form>
    </div>
  );
}
