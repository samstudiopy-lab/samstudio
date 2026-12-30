import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminSession } from "@/lib/auth/admin-session";

export default async function AdminConsoleLayout({ children }: { children: ReactNode }) {
  const identity = await getAdminSession();
  if (!identity) redirect("/admin/login");
  return <AdminShell email={identity.email}>{children}</AdminShell>;
}
