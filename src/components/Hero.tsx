import { t, type Lang } from "@/lib/i18n";
import type { Card, SiteMode, ShopSettings } from "@/lib/types";
import { buildWhatsAppLink } from "@/lib/utils";
import Counter from "./Counter";
import { IconSparkle, IconWhatsApp } from "./icons";
import Petals from "./Petals";
import Sparks from "./Sparks";

function PencilArt() {
  return (
    <svg
      viewBox="0 0 260 150"
      className="pencil-art"
      width="260"
      height="150"
      role="img"
      aria-label="Lightweight pencil art of cards"
    >
      {/* squiggle strokes — a light, sketchy flourish */}
      <path
        d="M8,120 C28,95 60,130 90,115 C120,100 150,140 180,125"
        stroke="currentColor"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.85"
      />
      <path
        d="M6,135 C40,120 80,155 120,135"
        stroke="currentColor"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
        opacity="0.6"
      />
      {/* tiny pencil-ish dots */}
      <circle cx="100" cy="40" r="3.5" fill="currentColor" opacity="0.9" />
      <circle cx="70" cy="60" r="2" fill="currentColor" opacity="0.7" />
      <circle cx="170" cy="45" r="2.5" fill="currentColor" opacity="0.65" />
      {/* sketch of a card */}
      <path
        d="M140,100 h70 v55 h-70 z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeDasharray="4 4"
        opacity="0.8"
      />
      <circle cx="175" cy="115" r="4" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
    </svg>
  );
}

export default function Hero({
  settings,
  cards,
  lang,
  mode,
}: {
  settings: ShopSettings;
  cards: Card[];
  lang: Lang;
  mode: SiteMode;
}) {
  const picks = cards.slice(0, mode === "premium" ? 3 : 1);
  const wa = buildWhatsAppLink(
    settings.whatsapp,
    `Hello ${settings.shop_name}! I would like to enquire about invitation cards.`,
  );

  return (
    <section className="hero mx-auto w-full max-w-7xl px-4 pb-2 pt-5 sm:px-6 sm:pt-8 lg:px-8">
      <div className="grid items-center gap-7 lg:grid-cols-[1.04fr_0.96fr] lg:gap-4">
        <div className="mx-auto max-w-xl text-center lg:mx-0 lg:max-w-none lg:text-left">
          <p className="eyebrow-pill">{t(lang, "hero.kicker")}</p>

          <h1 className="hero-title mt-4">
            {t(lang, "hero.line1")} <em>{t(lang, "hero.line2")}</em>
            <span className="block">{t(lang, "hero.line3")}</span>
          </h1>

          <p className="lead mx-auto mt-4 max-w-md lg:mx-0 lg:max-w-lg">
            {t(lang, "hero.subtitle2")}
          </p>

          <div className="mx-auto mt-6 flex w-full max-w-xs flex-col gap-2.5 sm:max-w-sm lg:mx-0 lg:max-w-none lg:flex-row lg:items-center">
            <a href="#gallery" className="btn btn-primary w-full lg:w-auto">
              {t(lang, "hero.browse")}
            </a>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline w-full lg:w-auto"
            >
              <IconWhatsApp size={17} />
              {t(lang, "hero.enquire")}
            </a>
          </div>

          <div className="stat-row mx-auto mt-7 lg:mx-0">
            <div>
              <p className="stat-label">{t(lang, "stats.years")}</p>
              <p className="stat-value">
                <Counter to={35} suffix="+" />
              </p>
            </div>
            <div>
              <p className="stat-label">{t(lang, "stats.occasions")}</p>
              <p className="stat-value">
                <Counter to={9} />
              </p>
            </div>
            <div>
              <p className="stat-label">{t(lang, "stats.trusted")}</p>
              <p className="stat-value">1</p>
            </div>
          </div>
        </div>

        <div className="hero-art">
          <Petals count={12} groupClass="absolute top-0 right-0 -mb-10 -mr-10" show={mode !== "premium"} />
          <div className="hero-circle" aria-hidden />
          {mode === "premium" ? (
            <div className="hero-cards">
              <div className="hero-card hero-card--left">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/hero-b.png" alt="" loading="eager" />
              </div>
              <div className="hero-card hero-card--main">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/hero-a.png" alt="" loading="eager" />
              </div>
              <div className="hero-card hero-card--right">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/hero-c.png" alt="" loading="eager" />
              </div>
            </div>
          ) : (
            <div className="lite-oval">
              <img src="/images/lite-oval.png" alt="" className="lite-oval-img" />
            </div>
          )}
          <div className="hero-chip">
            <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-gold/15 text-gold">
              <IconSparkle size={16} />
            </span>
            <span>{t(lang, "hero.chip")}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
