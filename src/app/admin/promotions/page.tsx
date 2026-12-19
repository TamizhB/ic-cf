import type { Metadata } from "next";
import AdminGuard from "@/components/admin/AdminGuard";
import PromotionsClient from "@/components/admin/PromotionsClient";
import { getOffer, listCards, listPromotions } from "@/lib/repo";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Promotions" };

export default async function PromotionsPage() {
  const [promotions, offer, settings, cards] = await Promise.all([
    listPromotions(),
    getOffer(),
    getSettings(),
    listCards(),
  ]);
  return (
    <AdminGuard>
      <div className="mb-5">
        <h1 className="font-display text-2xl font-semibold text-maroon">Promotions</h1>
        <p className="text-sm text-muted">Marquee messages and the featured offer banner.</p>
      </div>
      <PromotionsClient
        promotions={promotions}
        offer={offer}
        settings={settings}
        cardSlugs={cards.map((card) => card.slug)}
      />
    </AdminGuard>
  );
}
