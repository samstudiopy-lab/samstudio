import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { getAdminSession } from "@/lib/auth/admin-session";
import { redirect } from "next/navigation";

export default async function AdminLoginPage() {
  if (await getAdminSession()) redirect("/admin/dashboard");
  return <AdminLoginForm />;
}
