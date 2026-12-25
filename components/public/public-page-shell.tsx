"use client";

import type { ReactNode } from "react";
import { PublicPageHeader, SiteFooter } from "@/components/site-sections";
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
      <PublicPageHeader />
      {children}
      <SiteFooter settings={settings} />
    </main>
  );
}
