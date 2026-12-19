import type { MetadataRoute } from "next";
import { listCards } from "@/lib/repo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base =
    process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const entries: MetadataRoute.Sitemap = [
    { url: base, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    {
      url: `${base}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];
  const cards = await listCards();
  for (const card of cards) {
    entries.push({
      url: `${base}/?card=${card.slug}`,
      lastModified: new Date(card.updated_at),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }
  return entries;
}
