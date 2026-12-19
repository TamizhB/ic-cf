import type { Metadata } from "next";
import AdminGuard from "@/components/admin/AdminGuard";
import TaxonomyClient from "@/components/admin/TaxonomyClient";
import { listFunctionTypes, listTags } from "@/lib/repo";

export const metadata: Metadata = { title: "Types & Tags" };

export default async function TaxonomyPage() {
  const [types, tags] = await Promise.all([listFunctionTypes(true), listTags(true)]);
  return (
    <AdminGuard>
      <div className="mb-5">
        <h1 className="font-display text-2xl font-semibold text-maroon">Types & Tags</h1>
        <p className="text-sm text-muted">
          Manage the filters shown on the public site.
        </p>
      </div>
      <TaxonomyClient types={types} tags={tags} />
    </AdminGuard>
  );
}
