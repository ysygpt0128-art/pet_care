import { AdminDashboard } from "@/components/admin-dashboard";
import { AdminLogin } from "@/components/admin-login";
import { hasAdminSession } from "@/lib/auth";
import { listBookings } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function AdminPage() {
  const loggedIn = await hasAdminSession();

  if (!loggedIn) {
    return <AdminLogin />;
  }

  return <AdminDashboard initialBookings={listBookings()} />;
}
