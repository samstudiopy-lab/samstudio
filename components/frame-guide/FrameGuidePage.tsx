"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Check,
  Copy,
  Download,
  Focus,
  ImagePlus,
  Maximize2,
  MessageCircle,
  RotateCcw,
  Share2,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import { usePublicStudio, defaultSiteSettings } from "@/hooks/use-public-studio";
import type { StudioFrameStyleId } from "@/components/frame-guide/FrameStudioCanvas";
import { publicNavigation } from "@/components/public/navigation";

const FrameStudioCanvas = dynamic(
  () => import("@/components/frame-guide/FrameStudioCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#E8E4DC]">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-black/20 border-t-black" />
      </div>
    ),
  }
);

interface StyleItem {
  id: StudioFrameStyleId;
  label: string;
}

interface SizeItem {
  id: string;
  label: string;
  w: number;
  h: number;
  price: number;
}

const STYLES: StyleItem[] = [
  { id: "black", label: "Black Frame" },
  { id: "brown", label: "Brown Frame" },
  { id: "brown-gold", label: "Brown + Gold Frame" },
  { id: "gold", label: "Gold Frame" },
  { id: "white", label: "White Frame" },
];

const SIZES: SizeItem[] = [
  { id: "4x6", label: "4 × 6", w: 4, h: 6, price: 200 },
  { id: "6x8", label: "6 × 8", w: 6, h: 8, price: 250 },
  { id: "12x8", label: "12 × 8", w: 12, h: 8, price: 300 },
  { id: "12x15", label: "12 × 15", w: 12, h: 15, price: 400 },
  { id: "12x18", label: "12 × 18", w: 12, h: 18, price: 600 },
  { id: "12x24", label: "12 × 24", w: 12, h: 24, price: 750 },
  { id: "16x20", label: "16 × 20", w: 16, h: 20, price: 850 },
  { id: "16x24", label: "16 × 24", w: 16, h: 24, price: 950 },
  { id: "18x24", label: "18 × 24", w: 18, h: 24, price: 1000 },
  { id: "20x24", label: "20 × 24", w: 20, h: 24, price: 1100 },
  { id: "20x30", label: "20 × 30", w: 20, h: 30, price: 1500 },
  { id: "20x40", label: "20 × 40", w: 20, h: 40, price: 1900 },
  { id: "24x36", label: "24 × 36", w: 24, h: 36, price: 2200 },
  { id: "24x48", label: "24 × 48", w: 24, h: 48, price: 2500 },
  { id: "30x40", label: "30 × 40", w: 30, h: 40, price: 3200 },
];

function formatRupees(n: number): string {
  return `₹${n.toLocaleString("en-IN")}`;
}

/**
 * Renders the top-right L-shaped mitered corner sample matching the reference poster.
 */
function CornerSampleGraphic({ id }: { id: StudioFrameStyleId }) {
  const topBarStyle: React.CSSProperties = {};
  const rightBarStyle: React.CSSProperties = {};

  if (id === "black") {
    topBarStyle.background = "linear-gradient(180deg, #27272A 0%, #111113 100%)";
    rightBarStyle.background = "linear-gradient(90deg, #0D0D0F 0%, #232326 100%)";
  } else if (id === "brown") {
    topBarStyle.background =
      "repeating-linear-gradient(180deg, #6B2415 0px, #4B150B 4px, #5C1D10 8px)";
    rightBarStyle.background =
      "repeating-linear-gradient(90deg, #431209 0px, #642113 4px, #4D170C 8px)";
  } else if (id === "brown-gold") {
    topBarStyle.background =
      "repeating-linear-gradient(180deg, #6B2415 0px, #4B150B 4px, #5C1D10 8px)";
    rightBarStyle.background =
      "repeating-linear-gradient(90deg, #431209 0px, #642113 4px, #4D170C 8px)";
  } else if (id === "gold") {
    topBarStyle.background =
      "linear-gradient(180deg, #EAB93D 0%, #C58619 100%)";
    rightBarStyle.background =
      "linear-gradient(90deg, #B57410 0%, #DFA82E 100%)";
  } else {
    topBarStyle.background = "linear-gradient(180deg, #EFEFEF 0%, #D6D6D6 100%)";
    rightBarStyle.background = "linear-gradient(90deg, #CCCCCC 0%, #E6E6E6 100%)";
  }

  return (
    <div className="relative h-16 w-20 overflow-hidden bg-[#E5E7EB] shadow-inner">
      {/* Top horizontal mitered arm */}
      <div
        className="absolute inset-x-0 top-0 h-6"
        style={{
          ...topBarStyle,
          clipPath: "polygon(0 0, 100% 0, calc(100% - 24px) 100%, 0 100%)",
        }}
      />
      {/* Right vertical mitered arm */}
      <div
        className="absolute inset-y-0 right-0 w-6"
        style={{
          ...rightBarStyle,
          clipPath: "polygon(0 24px, 100% 0, 100% 100%, 0 100%)",
        }}
      />
      {/* 45-degree miter seam line */}
      <div
        className="pointer-events-none absolute right-0 top-0 h-6 w-6"
        style={{
          background:
            "linear-gradient(to bottom left, transparent 48%, rgba(0,0,0,0.38) 50%, transparent 52%)",
        }}
      />
      {/* Inner gold fillet for Brown + Gold */}
      {id === "brown-gold" && (
        <>
          <div
            className="absolute left-0 right-6 top-6 h-1.5 bg-gradient-to-b from-[#F0CA54] to-[#C69624]"
          />
          <div
            className="absolute bottom-0 right-6 top-6 w-1.5 bg-gradient-to-r from-[#C69624] to-[#F0CA54]"
          />
        </>
      )}
      {/* Inner wall shadow */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-6 top-6 shadow-[inset_-3px_3px_6px_rgba(0,0,0,0.22)]" />
    </div>
  );
}

export default function FrameGuidePage() {
  const { settings } = usePublicStudio();
  const whatsappNumber =
    settings?.whatsapp?.trim() || defaultSiteSettings.whatsapp;
  const whatsappDigits = whatsappNumber.replace(/[^\d]/g, "");

  const [selectedStyle, setSelectedStyle] =
    useState<StudioFrameStyleId>("brown-gold");
  const [selectedSize, setSelectedSize] = useState<SizeItem>(SIZES[6]); // 16 x 20
  const [orientation, setOrientation] = useState<"portrait" | "landscape">(
    "portrait"
  );
  const [cameraMode, setCameraMode] = useState<"full" | "corner">("full");
  const [showGlass, setShowGlass] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [copied, setCopied] = useState(false);

  // WhatsApp modal state
  const [showWhatsappModal, setShowWhatsappModal] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [imageCopiedHint, setImageCopiedHint] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  const orientedDims = useMemo(() => {
    const short = Math.min(selectedSize.w, selectedSize.h);
    const long = Math.max(selectedSize.w, selectedSize.h);
    return orientation === "portrait"
      ? { w: short, h: long }
      : { w: long, h: short };
  }, [selectedSize, orientation]);

  const activeStyleLabel = useMemo(
    () => STYLES.find((s) => s.id === selectedStyle)?.label ?? "Frame",
    [selectedStyle]
  );

  const handleFile = useCallback((file: File | undefined) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return;
    const url = URL.createObjectURL(file);
    setPhotoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    setPhotoName(file.name);
    setUploadedFile(file);
  }, []);

  const handleCanvasReady = useCallback((canvas: HTMLCanvasElement | null) => {
    canvasElRef.current = canvas;
  }, []);

  const whatsappMessage = useMemo(() => {
    const lines = [
      `Hello ${settings?.studioName || "SAM STUDIO"}, I would like to order a custom photo frame:`,
      "",
      `• Frame Style: ${activeStyleLabel}`,
      `• Size: ${selectedSize.label} inch (${orientation === "portrait" ? "Portrait" : "Landscape"})`,
      `• Glass: ${showGlass ? "With Protective Glass" : "Without Glass"}`,
      `• Price: ${formatRupees(selectedSize.price)}`,
    ];
    if (photoName) {
      lines.push(`• Photo File: ${photoName}`);
    }
    if (customerName.trim()) {
      lines.push(`• Name: ${customerName.trim()}`);
    }
    if (customerNote.trim()) {
      lines.push(`• Note: ${customerNote.trim()}`);
    }
    lines.push("", "I am attaching my photo below.");
    return lines.join("\n");
  }, [
    settings?.studioName,
    activeStyleLabel,
    selectedSize,
    orientation,
    showGlass,
    photoName,
    customerName,
    customerNote,
  ]);

  const getFramedPreviewFile = useCallback(async (): Promise<File | null> => {
    const canvas = canvasElRef.current;
    if (!canvas) return null;
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          resolve(null);
          return;
        }
        resolve(
          new File([blob], `frame-${selectedSize.id}-${selectedStyle}.png`, {
            type: "image/png",
          })
        );
      }, "image/png");
    });
  }, [selectedSize.id, selectedStyle]);

  const handleSendToWhatsapp = useCallback(async () => {
    setShareError(null);
    setImageCopiedHint(false);

    // Best-effort copy image to clipboard so Desktop WhatsApp Web users can Ctrl+V immediately
    try {
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        const fileToCopy = uploadedFile ?? (await getFramedPreviewFile());
        if (fileToCopy) {
          // ClipboardItem most reliably accepts image/png
          const pngFile =
            fileToCopy.type === "image/png"
              ? fileToCopy
              : await getFramedPreviewFile();
          if (pngFile) {
            await navigator.clipboard.write([
              new ClipboardItem({ "image/png": pngFile }),
            ]);
            setImageCopiedHint(true);
          }
        }
      }
    } catch {
      // Clipboard image write is optional; continue to WhatsApp link
    }

    const url = whatsappDigits
      ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(whatsappMessage)}`
      : `https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }, [uploadedFile, getFramedPreviewFile, whatsappDigits, whatsappMessage]);

  const handleNativeShareWithImage = useCallback(async () => {
    setShareError(null);
    const fileToShare = uploadedFile ?? (await getFramedPreviewFile());
    if (!fileToShare) {
      setShareError("Could not prepare image for sharing.");
      return;
    }

    if (
      typeof navigator !== "undefined" &&
      navigator.share &&
      navigator.canShare?.({ files: [fileToShare] })
    ) {
      try {
        await navigator.share({
          title: `${activeStyleLabel} (${selectedSize.label}")`,
          text: whatsappMessage,
          files: [fileToShare],
        });
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          setShareError("Sharing cancelled or unsupported on this device.");
        }
      }
    } else {
      setShareError(
        "Direct file sharing is supported on mobile browsers. On desktop, click 'Open WhatsApp' and paste (Ctrl+V) or attach your photo."
      );
    }
  }, [
    uploadedFile,
    getFramedPreviewFile,
    activeStyleLabel,
    selectedSize.label,
    whatsappMessage,
  ]);

  const handleDownloadPreview = useCallback(async () => {
    const previewFile = await getFramedPreviewFile();
    if (!previewFile) return;
    const url = URL.createObjectURL(previewFile);
    const a = document.createElement("a");
    a.href = url;
    a.download = previewFile.name;
    a.click();
    URL.revokeObjectURL(url);
  }, [getFramedPreviewFile]);

  const handleCopy = useCallback(async () => {
    const text = `Frame: ${activeStyleLabel}\nSize: ${selectedSize.label} inch (${orientation})\nPrice: ${formatRupees(selectedSize.price)}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  }, [activeStyleLabel, selectedSize, orientation]);

  return (
    <div className="min-h-screen bg-[#DCDAD5] text-[#111111] pb-20">
      {/* Compact Header */}
      <header className="border-b border-black/10 bg-[#ECEAE4] px-4 py-3 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 2xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <div>
              <h1 className="text-base font-bold tracking-tight text-[#111111] sm:text-lg">
                3D Photo Frame Studio &amp; Price Guide
              </h1>
              <p className="text-xs text-neutral-600">
                Click any frame style or size on the rate card to inspect it in 3D
              </p>
            </div>
            <div className="col-start-2 row-start-1 text-right 2xl:col-start-3">
              <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                Selected
              </span>
              <p className="text-sm font-bold text-[#111111]">
                {activeStyleLabel} · {selectedSize.label}&quot; ·{" "}
                {formatRupees(selectedSize.price)}
              </p>
            </div>
            <nav
              className="col-span-2 flex gap-5 overflow-x-auto border-t border-black/10 pt-3 2xl:col-span-1 2xl:col-start-2 2xl:row-start-1 2xl:justify-center 2xl:overflow-visible 2xl:border-t-0 2xl:pt-0"
              aria-label="Primary navigation"
            >
              {publicNavigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.12em] text-neutral-700 transition-colors hover:text-[#9F8054]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Split Layout: Left 3D Viewport + Right Poster Rate Card */}
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 p-4 sm:p-6 lg:grid-cols-12">
        {/* Left: Interactive Three.js 3D Viewport */}
        <section className="flex flex-col gap-3 lg:col-span-6">
          <div className="relative h-[420px] w-full overflow-hidden rounded-2xl border border-black/15 bg-[#E8E4DC] shadow-md sm:h-[520px] lg:h-[600px]">
            <FrameStudioCanvas
              styleId={selectedStyle}
              widthInches={orientedDims.w}
              heightInches={orientedDims.h}
              photoUrl={photoUrl}
              showGlass={showGlass}
              cameraMode={cameraMode}
              resetSignal={resetSignal}
              onCanvasReady={handleCanvasReady}
            />

            {/* Top-left Mode Switcher: Full Frame vs Corner Miter */}
            <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-lg border border-black/10 bg-white/90 p-1 shadow-sm backdrop-blur">
              <button
                type="button"
                onClick={() => setCameraMode("full")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  cameraMode === "full"
                    ? "bg-[#111111] text-white"
                    : "text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                <Square className="h-3.5 w-3.5" />
                <span>Full Frame</span>
              </button>
              <button
                type="button"
                onClick={() => setCameraMode("corner")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  cameraMode === "corner"
                    ? "bg-[#111111] text-white"
                    : "text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                <Focus className="h-3.5 w-3.5" />
                <span>Corner Miter</span>
              </button>
            </div>

            {/* Top-right Controls */}
            <div className="absolute right-3 top-3 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setOrientation((o) =>
                    o === "portrait" ? "landscape" : "portrait"
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-black/15 bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-[#111111] shadow-sm backdrop-blur hover:bg-white"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span className="capitalize">{orientation}</span>
              </button>
              <button
                type="button"
                onClick={() => setResetSignal((n) => n + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-black/15 bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-[#111111] shadow-sm backdrop-blur hover:bg-white"
                title="Reset 3D Camera"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {/* Bottom-left Glass Toggle */}
            <div className="absolute bottom-3 left-3">
              <button
                type="button"
                onClick={() => setShowGlass((g) => !g)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur transition ${
                  showGlass
                    ? "border-[#111111] bg-[#111111] text-white"
                    : "border-black/15 bg-white/90 text-[#111111]"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Glass Reflection: {showGlass ? "On" : "Off"}</span>
              </button>
            </div>
          </div>

          {/* Photo Upload Bar */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-black/10 bg-white px-4 py-3 shadow-sm">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#111111] hover:underline"
            >
              <ImagePlus className="h-4 w-4 text-neutral-700" />
              <span>
                {photoName ? `Photo: ${photoName}` : "Upload Your Photo (JPG / PNG)"}
              </span>
            </button>
            {photoUrl && (
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(photoUrl);
                  setPhotoUrl(null);
                  setPhotoName(null);
                  setUploadedFile(null);
                  if (fileRef.current) fileRef.current.value = "";
                }}
                className="text-xs font-medium text-neutral-500 hover:text-black"
              >
                Reset Photo
              </button>
            )}
          </div>
        </section>

        {/* Right: Exact Poster Board from the Image */}
        <section className="lg:col-span-6">
          <div className="rounded-xl border border-black/15 bg-[#ECEEEF] p-5 shadow-md sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-stretch">
              {/* Left Column of Poster: 5 Corner Samples */}
              <div className="flex flex-row flex-wrap justify-between gap-3 sm:w-[34%] sm:flex-col sm:justify-around">
                {STYLES.map((st) => {
                  const active = st.id === selectedStyle;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSelectedStyle(st.id)}
                      className={`group flex flex-col items-center rounded-lg p-2 transition ${
                        active
                          ? "bg-white ring-2 ring-[#111111] shadow-sm"
                          : "hover:bg-white/60"
                      }`}
                    >
                      <CornerSampleGraphic id={st.id} />
                      <span className="mt-1.5 text-center text-[11px] font-bold tracking-tight text-[#111111]">
                        {st.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Vertical Divider Line */}
              <div className="hidden w-px bg-black/25 sm:block" />

              {/* Right Column of Poster: Rounded Price Table */}
              <div className="flex-1">
                <div className="overflow-hidden rounded-2xl border border-black/40 bg-[#ECEEEF]">
                  {/* Table Header */}
                  <div className="grid grid-cols-2 bg-[#111111] text-white">
                    <div className="border-r border-white/35 px-3 py-3 text-center text-xs font-extrabold tracking-wider uppercase sm:text-sm">
                      SIZE (INCH)
                    </div>
                    <div className="px-3 py-3 text-center text-xs font-extrabold tracking-wider uppercase sm:text-sm">
                      PRICE (₹)
                    </div>
                  </div>

                  {/* 15 Size Rows */}
                  <div>
                    {SIZES.map((row, idx) => {
                      const active = row.id === selectedSize.id;
                      return (
                        <button
                          key={row.id}
                          type="button"
                          onClick={() => setSelectedSize(row)}
                          className={`grid w-full grid-cols-2 text-center transition ${
                            active
                              ? "bg-[#111111] text-white font-bold"
                              : idx % 2 === 0
                                ? "bg-[#E2E4E7] text-[#111111] hover:bg-[#D5D8DC]"
                                : "bg-[#EFEFF1] text-[#111111] hover:bg-[#E1E3E6]"
                          }`}
                        >
                          <span
                            className={`border-r px-3 py-1.5 text-sm font-bold sm:text-base ${
                              active ? "border-white/25" : "border-black/25"
                            }`}
                          >
                            {row.label}
                          </span>
                          <span className="px-3 py-1.5 text-sm font-bold sm:text-base">
                            {formatRupees(row.price)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Sticky Selection Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/15 bg-white/95 px-4 py-3 shadow-lg backdrop-blur sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm">
            <span className="font-bold text-[#111111]">{activeStyleLabel}</span>
            <span className="text-neutral-400">|</span>
            <span className="font-semibold text-neutral-800">
              {selectedSize.label} inch ({orientation})
            </span>
            <span className="text-neutral-400">|</span>
            <span className="font-bold text-[#111111]">
              {formatRupees(selectedSize.price)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="hidden items-center gap-1.5 rounded-lg border border-black/20 bg-white px-3 py-2 text-xs font-semibold text-[#111111] transition hover:bg-neutral-100 sm:inline-flex"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Details</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setShareError(null);
                setImageCopiedHint(false);
                setShowWhatsappModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#15803D]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Send to WhatsApp</span>
            </button>
          </div>
        </div>
      </div>

      {/* WhatsApp Order & Image Modal */}
      {showWhatsappModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-black/15 bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#16A34A]">
                  WhatsApp Frame Order
                </p>
                <h2
                  id="wa-modal-title"
                  className="mt-0.5 text-lg font-bold text-[#111111]"
                >
                  Send Frame Details &amp; Photo
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowWhatsappModal(false)}
                className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100 hover:text-black"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Selected Summary + Photo Thumbnail */}
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-black/10 bg-[#F4F4F5] p-3">
              {photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoUrl}
                  alt="Selected upload"
                  className="h-14 w-14 shrink-0 rounded-lg border border-black/10 object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-dashed border-black/20 bg-white text-[10px] font-semibold text-neutral-500">
                  3D View
                </div>
              )}
              <div className="min-w-0 flex-1 text-xs">
                <p className="font-bold text-[#111111]">{activeStyleLabel}</p>
                <p className="text-neutral-600">
                  {selectedSize.label}&quot; ({orientation}) ·{" "}
                  {showGlass ? "With Glass" : "No Glass"}
                </p>
                <p className="mt-0.5 font-bold text-[#111111]">
                  {formatRupees(selectedSize.price)}
                </p>
              </div>
            </div>

            {/* Optional Customer Name & Note */}
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Your Name (optional)
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-lg border border-black/15 px-3 py-2 text-xs text-[#111111] outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Delivery / Print Note (optional)
                </label>
                <input
                  type="text"
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="e.g. Matte finish print, urgent"
                  className="w-full rounded-lg border border-black/15 px-3 py-2 text-xs text-[#111111] outline-none focus:border-black"
                />
              </div>
            </div>

            {imageCopiedHint && (
              <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-800">
                Preview image copied to clipboard — press Ctrl+V in WhatsApp to attach it!
              </p>
            )}

            {shareError && (
              <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-800">
                {shareError}
              </p>
            )}

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleSendToWhatsapp}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#15803D]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Open WhatsApp ({whatsappNumber})</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleNativeShareWithImage}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-black/15 bg-white px-3 py-2 text-xs font-semibold text-[#111111] hover:bg-neutral-50"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share Image File</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPreview}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-black/15 bg-white px-3 py-2 text-xs font-semibold text-[#111111] hover:bg-neutral-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Save 3D Preview</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
