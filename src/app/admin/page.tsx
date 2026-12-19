import type { Metadata } from "next";
import AdminGuard from "@/components/admin/AdminGuard";
import DashboardClient from "@/components/admin/DashboardClient";
import { listCards, listTags } from "@/lib/repo";

export const metadata: Metadata = { title: "Dashboard" };

export default async function AdminDashboard() {
  const [active, withDeleted, tags] = await Promise.all([
    listCards({ includeDrafts: true, includeDeleted: false }),
    listCards({ includeDrafts: true, includeDeleted: true }),
    listTags(true),
  ]);
  const trashed = withDeleted.filter((card) => card.deleted_at);

  return (
    <AdminGuard>
      <div className="mb-5">
        <h1 className="font-display text-2xl font-semibold text-maroon">Cards</h1>
        <p className="text-sm text-muted">
          {active.length} active · {trashed.length} in trash
        </p>
      </div>
      <DashboardClient active={active} trashed={trashed} tags={tags} />
    </AdminGuard>
  );
}
