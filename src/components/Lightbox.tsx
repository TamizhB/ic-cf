"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type TouchEvent as ReactTouchEvent,
} from "react";
import { createPortal } from "react-dom";
import { t, type Lang } from "@/lib/i18n";
import type { Card, ShopSettings } from "@/lib/types";
import {
  absoluteUrl,
  buildCardWhatsAppMessage,
  buildWhatsAppLink,
  cardUrl,
  cn,
} from "@/lib/utils";
import {
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconCopy,
  IconMapPin,
  IconPhone,
  IconShare,
  IconWhatsApp,
  IconX,
  IconZoomIn,
} from "./icons";
import { useLang } from "./LangProvider";

interface LightboxProps {
  cards: Card[];
  slug: string | null;
  settings: ShopSettings;
  onClose: () => void;
  onNavigate: (slug: string) => void;
}

export default function Lightbox({
  cards,
  slug,
  settings,
  onClose,
  onNavigate,
}: LightboxProps) {
  const [imageIndex, setImageIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [copied, setCopied] = useState(false);
  const t = useLang().t;
  const panelRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const index = cards.findIndex((c) => c.slug === slug);
  const card = index >= 0 ? cards[index] : null;
  const images = card?.images?.length ? card.images : [];
  const current = images[imageIndex] || null;

  useEffect(() => {
    setImageIndex(0);
    setZoomed(false);
    setCopied(false);
  }, [slug]);

  useEffect(() => {
    if (!card) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, [card]);

  const goPrev = useCallback(() => {
    if (index > 0) onNavigate(cards[index - 1].slug);
  }, [index, cards, onNavigate]);

  const goNext = useCallback(() => {
    if (index >= 0 && index < cards.length - 1) onNavigate(cards[index + 1].slug);
  }, [index, cards, onNavigate]);

  useEffect(() => {
    if (!card) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [card, onClose, goPrev, goNext]);

  function trapFocus(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key !== "Tab" || !panelRef.current) return;
    const focusables = panelRef.current.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      last.focus();
      e.preventDefault();
    } else if (!e.shiftKey && document.activeElement === last) {
      first.focus();
      e.preventDefault();
    }
  }

  function onTouchStart(e: ReactTouchEvent<HTMLDivElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function onTouchEnd(e: ReactTouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null || images.length < 2) return;
    const end = e.changedTouches[0]?.clientX ?? 0;
    const delta = end - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) setImageIndex((i) => (i + 1) % images.length);
    else setImageIndex((i) => (i - 1 + images.length) % images.length);
  }

  if (!card) return null;

  const url = absoluteUrl(cardUrl(card.slug));
  const waHref = buildWhatsAppLink(
    settings.whatsapp,
    buildCardWhatsAppMessage(settings.wa_template, card, settings.shop_name, url),
  );
  const telHref = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;

  async function share() {
    const shareData = {
      title: card!.title,
      text: `Invite: ${card!.title}`,
      url,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        /* user cancelled */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy this link", url);
    }
  }

  const detail = (
    <div className="flex flex-col gap-4 p-5 sm:p-6">
      <div>
        <span className="badge bg-gold/20! text-maroon!">{card.types[0]?.name ?? "Invitation"}</span>
        <h2 className="mt-2 font-display text-2xl font-semibold text-maroon sm:text-3xl">
          {card.title}
        </h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {card.types.map((t) => (
            <span key={`t-${t.id}`} className="chip chip-tag">
              {t.name}
            </span>
          ))}
          {card.tags.map((t) => (
            <span
              key={`g-${t.id}`}
              className={cn("chip chip-tag", t.is_system && "chip-system")}
            >
              {t.name}
            </span>
          ))}
        </div>
      </div>
      {card.description && <p className="text-sm leading-relaxed text-muted">{card.description}</p>}

      {card.specs.length > 0 && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t border-gold/30 pt-4 text-sm">
          {card.specs.map((spec, i) => (
            <div key={i} className="contents">
              <dt className="font-semibold text-charcoal">{spec.key}</dt>
              <dd className="text-muted">{spec.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-2 flex flex-wrap gap-2">
        <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
          <IconWhatsApp size={17} /> {t("lightbox.enquire")}
        </a>
        <a href={telHref} className="btn btn-outline">
          <IconPhone size={16} /> {t("lightbox.call")}
        </a>
        <a
          href={settings.map_link}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline"
        >
          <IconMapPin size={16} /> {t("lightbox.visit")}
        </a>
        <button type="button" onClick={share} className="btn btn-ghost">
          {copied ? <IconCheck size={16} /> : <IconShare size={16} />}
          {copied ? t("lightbox.copied") : t("lightbox.share")}
        </button>
      </div>
    </div>
  );

  const content = (
    <div
      className="lightbox-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={card.title}
        onKeyDown={trapFocus}
        className="lightbox-panel outline-none!"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="icon-btn absolute right-3 top-3 z-20 bg-white/85"
        >
          <IconX size={18} />
        </button>

        <div className="flex min-h-0 flex-col">
          <div
            className="lightbox-media"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {current && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={current.url}
                alt={current.alt || card.title}
                onClick={() => setZoomed((z) => !z)}
                className={cn(zoomed && "zoomed")}
                draggable={false}
              />
            )}
            {!zoomed && (
              <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-black/45 px-2.5 py-1 text-[0.68rem] font-semibold text-white">
                <IconZoomIn size={12} className="mr-1 inline" /> {t("lightbox.tapToZoom")}
              </span>
            )}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() =>
                    setImageIndex((i) => (i - 1 + images.length) % images.length)
                  }
                  className="icon-btn absolute left-2 top-1/2 -translate-y-1/2 bg-white/85"
                >
                  <IconChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() => setImageIndex((i) => (i + 1) % images.length)}
                  className="icon-btn absolute right-2 top-1/2 -translate-y-1/2 bg-white/85"
                >
                  <IconChevronRight size={18} />
                </button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="lightbox-thumbs">
              {images.map((image, i) => (
                <button
                  key={image.id}
                  type="button"
                  className={cn("lightbox-thumb", i === imageIndex && "active")}
                  onClick={() => setImageIndex(i)}
                  aria-label={`Image ${i + 1}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image.thumb} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="min-h-0 overflow-y-auto">{detail}</div>

        {cards.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous card"
              onClick={goPrev}
              disabled={index <= 0}
              className="icon-btn absolute -left-2 top-1/2 -translate-y-1/2 bg-white shadow disabled:opacity-30 sm:-left-5"
            >
              <IconChevronLeft size={20} />
            </button>
            <button
              type="button"
              aria-label="Next card"
              onClick={goNext}
              disabled={index >= cards.length - 1}
              className="icon-btn absolute -right-2 top-1/2 -translate-y-1/2 bg-white shadow disabled:opacity-30 sm:-right-5"
            >
              <IconChevronRight size={20} />
            </button>
          </>
        )}
      </div>
    </div>
  );

  if (typeof document === "undefined") return content;
  return createPortal(content, document.body);
}
