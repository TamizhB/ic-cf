import type { Metadata } from "next";
import AdminGuard from "@/components/admin/AdminGuard";
import CardForm from "@/components/admin/CardForm";
import { listFunctionTypes, listTags } from "@/lib/repo";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "New card" };

export default async function NewCardPage() {
  const [types, tags, settings] = await Promise.all([
    listFunctionTypes(true),
    listTags(true),
    getSettings(),
  ]);
  return (
    <AdminGuard>
      <div className="mb-5">
        <h1 className="font-display text-2xl font-semibold text-maroon">New card</h1>
        <p className="text-sm text-muted">Add a new invitation to the catalogue.</p>
      </div>
      <CardForm types={types} tags={tags} shopName={settings.shop_name} />
    </AdminGuard>
  );
}
