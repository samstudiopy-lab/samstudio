"use client";

import {
  ArrowLeft,
  Camera,
  Film,
  HelpCircle,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Package,
  Settings,
  Star,
  Tags,
  WandSparkles
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useState } from "react";

const navigation = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/events", label: "Wedding Stories", icon: Camera },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/films", label: "Cinematic Films", icon: Film },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/services", label: "Services", icon: WandSparkles },
  { href: "/admin/packages", label: "Packages", icon: Package },
  { href: "/admin/testimonials", label: "Testimonials", icon: Star },
  { href: "/admin/faqs", label: "FAQs", icon: HelpCircle },
  { href: "/admin/enquiries", label: "Enquiries", icon: Mail },
  { href: "/admin/settings", label: "Site settings", icon: Settings }
];

export function AdminShell({
  children,
  email
}: {
  children: ReactNode;
  email?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLogoutError("");
    try {
      const response = await fetch("/api/auth/session", { method: "DELETE" });
      if (!response.ok) throw new Error("Could not end the administrator session.");
      router.replace("/admin/login");
      router.refresh();
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Could not end the administrator session.");
    }
  }

  return (
    <main className="admin-app">
      <aside className="admin-sidebar">
        <Link href="/" className="admin-sidebar-brand">SAM <span>STUDIO</span></Link>
        <p className="admin-sidebar-label">STUDIO MANAGEMENT</p>
        <nav aria-label="Admin navigation">
          {navigation.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`admin-nav-link${pathname.startsWith(href) ? " is-active" : ""}`}
            >
              <Icon size={16} strokeWidth={1.6} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <span className="admin-account-label">{email ?? "Studio administrator"}</span>
          <button className="admin-nav-link admin-logout" onClick={() => void handleLogout()}>
            <LogOut size={16} strokeWidth={1.6} /> Sign out
          </button>
          <Link className="admin-public-link" href="/"><ArrowLeft size={14} /> View public site</Link>
        </div>
      </aside>
      <section className="admin-content">
        {logoutError && <p className="admin-error" role="alert">{logoutError}</p>}
        {children}
      </section>
    </main>
  );
}
