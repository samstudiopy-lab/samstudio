"use client";

import type { ReactNode } from "react";
import { BrandHeader } from "@/components/sam/BrandHeader";
import { LuxuryFooter } from "@/components/sam/ContactAndFooter";
import type { SiteSettingsRecord } from "@/types/content";

export function PublicPageShell({
  children,
  settings,
  className = "public-page-shell"
}: {
  children: ReactNode;
  settings: SiteSettingsRecord;
  className?: string;
}) {
  return (
    <main className={className} data-theme="light">
      <BrandHeader studioName={settings.studioName || "SAM STUDIO"} />
      <div className="pt-20">{children}</div>
      <LuxuryFooter settings={settings} />
    </main>
  );
}
