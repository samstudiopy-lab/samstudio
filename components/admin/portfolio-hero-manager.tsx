"use client";

import { useEffect, useState } from "react";
import { ImagePlus, LoaderCircle, Trash2 } from "lucide-react";

type ImageSectionKey = "landing" | "portfolio";

export function PortfolioHeroManager() {
  const [landingImages, setLandingImages] = useState<string[]>([]);
  const [portfolioImages, setPortfolioImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadingSection, setUploadingSection] = useState<ImageSectionKey | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void Promise.all([
      fetch("/api/admin/landing-images", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/admin/portfolio-hero", { cache: "no-store" }).then((r) => r.json())
    ])
      .then(([landingResult, portfolioResult]) => {
        if (!active) return;
        if (Array.isArray(landingResult?.heroBanners)) {
          setLandingImages(landingResult.heroBanners);
        }
        if (Array.isArray(portfolioResult?.portfolioHeroImages)) {
          setPortfolioImages(portfolioResult.portfolioHeroImages);
        }
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load site images.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function saveSectionImages(section: ImageSectionKey, nextImages: string[]) {
    const endpoint = section === "landing" ? "/api/admin/landing-images" : "/api/admin/portfolio-hero";
    const body =
      section === "landing"
        ? { heroBanners: nextImages }
        : { portfolioHeroImages: nextImages };

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const result = (await response.json()) as {
      heroBanners?: string[];
      portfolioHeroImages?: string[];
      error?: string;
    };
    if (!response.ok) {
      throw new Error(result.error ?? "Could not save images.");
    }
    if (section === "landing") {
      setLandingImages(result.heroBanners ?? nextImages);
    } else {
      setPortfolioImages(result.portfolioHeroImages ?? nextImages);
    }
  }

  async function handleUpload(section: ImageSectionKey, fileList: FileList | null) {
    if (!fileList || fileList.length === 0 || uploadingSection !== null) return;
    setError("");
    setMessage("");
    setUploadingSection(section);
    const eventId = section === "landing" ? "landing-hero" : "portfolio-hero";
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
            eventId,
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

      const currentImages = section === "landing" ? landingImages : portfolioImages;
      const nextImages = [...currentImages, ...uploadedUrls];
      await saveSectionImages(section, nextImages);
      setMessage(
        uploadedUrls.length === 1
          ? "Image added and published."
          : `${uploadedUrls.length} images added and published.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not upload image.");
    } finally {
      setUploadingSection(null);
    }
  }

  async function handleRemove(section: ImageSectionKey, urlToRemove: string) {
    setError("");
    setMessage("");
    try {
      const currentImages = section === "landing" ? landingImages : portfolioImages;
      const nextImages = currentImages.filter((url) => url !== urlToRemove);
      await saveSectionImages(section, nextImages);
      setMessage("Image removed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove image.");
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">SITE SETTINGS</p>
          <h1>Site Settings</h1>
          <p className="admin-page-intro">
            Manage background images for the Landing Page and Portfolio Hero section. Multiple images automatically cycle every 2 seconds.
          </p>
        </div>
      </header>

      {error && <p className="admin-error" role="alert">{error}</p>}
      {message && <p className="admin-status-note" role="status">{message}</p>}

      {/* Landing Page Background Images */}
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <p className="admin-eyebrow">01 / HOMEPAGE HERO</p>
            <h2>
              Landing Page Background Images{" "}
              <span className="admin-count">{String(landingImages.length).padStart(2, "0")}</span>
            </h2>
          </div>
          <label
            className={`admin-button admin-button-primary admin-file-picker${
              uploadingSection !== null ? " is-disabled" : ""
            }`}
          >
            {uploadingSection === "landing" ? <LoaderCircle size={16} className="spin" /> : <ImagePlus size={16} />}
            {uploadingSection === "landing" ? "Uploading…" : "Add Landing Page Image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={uploadingSection !== null}
              onChange={(event) => {
                void handleUpload("landing", event.target.files);
                event.target.value = "";
              }}
            />
          </label>
        </div>

        {isLoading ? (
          <p className="admin-table-loading">Loading landing page images…</p>
        ) : landingImages.length === 0 ? (
          <div className="admin-empty-state">
            <p>No landing page background images added yet.</p>
          </div>
        ) : (
          <div className="admin-hero-banners-grid">
            {landingImages.map((url, index) => (
              <div className="admin-hero-banner-card" key={`${url}-${index}`}>
                <img src={url} alt={`Landing page background ${index + 1}`} />
                <button
                  type="button"
                  className="admin-hero-banner-remove"
                  aria-label={`Remove landing page image ${index + 1}`}
                  onClick={() => void handleRemove("landing", url)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Portfolio Hero Section Images */}
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <p className="admin-eyebrow">02 / PORTFOLIO HERO</p>
            <h2>
              Portfolio Hero Section Images{" "}
              <span className="admin-count">{String(portfolioImages.length).padStart(2, "0")}</span>
            </h2>
          </div>
          <label
            className={`admin-button admin-button-primary admin-file-picker${
              uploadingSection !== null ? " is-disabled" : ""
            }`}
          >
            {uploadingSection === "portfolio" ? <LoaderCircle size={16} className="spin" /> : <ImagePlus size={16} />}
            {uploadingSection === "portfolio" ? "Uploading…" : "Add Portfolio Hero Image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={uploadingSection !== null}
              onChange={(event) => {
                void handleUpload("portfolio", event.target.files);
                event.target.value = "";
              }}
            />
          </label>
        </div>

        {isLoading ? (
          <p className="admin-table-loading">Loading portfolio hero images…</p>
        ) : portfolioImages.length === 0 ? (
          <div className="admin-empty-state">
            <p>No portfolio hero images added yet.</p>
          </div>
        ) : (
          <div className="admin-hero-banners-grid">
            {portfolioImages.map((url, index) => (
              <div className="admin-hero-banner-card" key={`${url}-${index}`}>
                <img src={url} alt={`Portfolio hero ${index + 1}`} />
                <button
                  type="button"
                  className="admin-hero-banner-remove"
                  aria-label={`Remove portfolio hero image ${index + 1}`}
                  onClick={() => void handleRemove("portfolio", url)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
