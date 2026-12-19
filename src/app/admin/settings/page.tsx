import type { Metadata } from "next";
import AdminGuard from "@/components/admin/AdminGuard";
import SettingsClient from "@/components/admin/SettingsClient";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const settings = await getSettings();
  return (
    <AdminGuard>
      <div className="mb-5">
        <h1 className="font-display text-2xl font-semibold text-maroon">Settings</h1>
        <p className="text-sm text-muted">Shop details, contact links, theme and SEO.</p>
      </div>
      <SettingsClient settings={settings} />
    </AdminGuard>
  );
}
