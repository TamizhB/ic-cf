import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminGuard from "@/components/admin/AdminGuard";
import CardForm from "@/components/admin/CardForm";
import { getCardById, listFunctionTypes, listTags } from "@/lib/repo";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Edit card" };

export default async function EditCardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [card, types, tags, settings] = await Promise.all([
    getCardById(Number(id)),
    listFunctionTypes(true),
    listTags(true),
    getSettings(),
  ]);
  if (!card) redirect("/admin-ctr");

  return (
    <AdminGuard>
      <div className="mb-5">
        <h1 className="font-display text-2xl font-semibold text-maroon">Edit card</h1>
        <p className="text-sm text-muted">
          {card.title} · <span className="text-xs">/{card.slug}</span>
        </p>
      </div>
      <CardForm card={card} types={types} tags={tags} shopName={settings.shop_name} />
    </AdminGuard>
  );
}
