import { t, type Lang } from "@/lib/i18n";
import type { FeaturedOffer, ShopSettings } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import Reveal from "./Reveal";

function OfferArt({ shopName }: { shopName: string }) {
  // The Featured Offer artwork has no image; show a tasteful brand mark in gold
  // (initials of the shop name, e.g. "Yazhini Cards" → "YC") instead of the shop's first letter.
  const letters = shopName
    .split("&")
    .map((part) => part.trim().charAt(0).toUpperCase())
    .filter(Boolean)
    .join("");
  const label = letters || "YC";
  return (
    <div className="kenburns relative flex h-52 items-center justify-center overflow-hidden rounded-lg border border-gold/50 bg-maroon shadow-lg sm:h-64">
      <div className="hero-pattern" />
      <div className="text-center">
        <span className="font-display text-6xl text-gold/90">{label}</span>
        <div className="ornament mt-2 justify-center opacity-80">
          <span className="diamond" />
        </div>
        <div className="mt-1 font-display text-xl text-gold/85">Yazhini Cards</div>
      </div>
    </div>
  );
}

export default function OfferBanner({
  offer,
  settings,
  lang = "en",
}: {
  offer: FeaturedOffer | null;
  settings: ShopSettings;
  lang?: Lang;
}) {
  if (!offer) return null;
  const validity = offer.ends_at
    ? `Valid till ${formatDate(offer.ends_at)}`
    : offer.starts_at
      ? `From ${formatDate(offer.starts_at)}`
      : null;

  return (
    <Reveal>
      <section className="hero-frame divider-corner relative mx-auto mt-6 max-w-6xl overflow-hidden px-5 py-8 sm:px-10">
        <div className="hero-pattern" data-parallax="0.15" />
        <div className="relative grid gap-6 sm:grid-cols-[1.4fr_1fr] sm:items-center">
          <div>
            <span className="badge bg-gold/20! text-maroon!">{t(lang, "offer.featured")}</span>
            <h2 className="mt-3 font-display text-2xl font-semibold text-maroon sm:text-3xl">
              {offer.title}
            </h2>
            <p className="mt-2 max-w-2xl whitespace-pre-line text-[13px] leading-6 text-muted sm:text-[15px] sm:leading-7">
              {offer.description}
            </p>
            {validity && (
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                {validity}
              </p>
            )}
          </div>
          <div className="relative">
            {offer.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={offer.image}
                alt={offer.title}
                className="kenburns w-full rounded-md border border-gold/50 object-cover shadow-lg"
              />
            ) : (
              <OfferArt shopName={settings.shop_name} />
            )}
          </div>
        </div>
      </section>
    </Reveal>
  );
}
