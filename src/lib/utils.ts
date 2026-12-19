import type { Card, SiteMode } from "./types";

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function slugify(input: string): string {
  return input
    .toString()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function isNewArrival(card: Card): boolean {
  if (!card.created_at) return false;
  const created = new Date(card.created_at).getTime();
  if (Number.isNaN(created)) return false;
  const days = (Date.now() - created) / (1000 * 60 * 60 * 24);
  return days <= 14;
}

export function cardUrl(slug: string): string {
  return `/?card=${encodeURIComponent(slug)}`;
}

export function absoluteUrl(path: string): string {
  const base = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "";
  if (!base) return path;
  return `${base.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildWhatsAppLink(whatsapp: string, message: string): string {
  const num = whatsapp.replace(/[^0-9]/g, "");
  const text = encodeURIComponent(message);
  return `https://wa.me/${num}?text=${text}`;
}

export function buildCardWhatsAppMessage(
  template: string,
  card: Card,
  shopName: string,
  url: string,
): string {
  return template
    .replaceAll("{card_title}", card.title)
    .replaceAll("{card_url}", url)
    .replaceAll("{shop_name}", shopName);
}

export function promotionHref(
  linkType: string,
  linkTarget: string,
): string | null {
  if (!linkType || linkType === "none" || !linkTarget) return null;
  switch (linkType) {
    case "card":
      return cardUrl(linkTarget);
    case "filter":
      return `/?${linkTarget}`;
    case "contact":
      return "/contact";
    case "external":
      return linkTarget;
    default:
      return null;
  }
}

export function isOfferActive(
  offer: { starts_at: string | null; ends_at: string | null; is_active: boolean },
  now = new Date(),
): boolean {
  if (!offer.is_active) return false;
  if (offer.starts_at && new Date(offer.starts_at) > now) return false;
  if (offer.ends_at && new Date(offer.ends_at) < now) return false;
  return true;
}

export function isPromotionActive(
  promo: { starts_at: string | null; ends_at: string | null; is_active: boolean },
  now = new Date(),
): boolean {
  if (!promo.is_active) return false;
  if (promo.starts_at && new Date(promo.starts_at) > now) return false;
  if (promo.ends_at && new Date(promo.ends_at) < now) return false;
  return true;
}

export function modeFromCookie(value: string | undefined): SiteMode {
  return value === "premium" ? "premium" : "lite";
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}
