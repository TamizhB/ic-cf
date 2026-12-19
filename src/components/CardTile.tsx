"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { Card, SiteMode } from "@/lib/types";
import { cn } from "@/lib/utils";
import { IconStar } from "./icons";
import { useLang } from "./LangProvider";

export default function CardTile({
  card,
  mode,
  onOpen,
}: {
  card: Card;
  mode: SiteMode;
  onOpen: (card: Card) => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const t = useLang().t;
  const src = card.cover_image || card.images[0]?.url || "";
  const thumb = card.images[0]?.thumb || "";
  const shownTags = card.tags.slice(0, 2);
  const trending = card.tags.some((t) => t.slug === "trending");

  // Images served from cache can finish before React hydrates, in which case
  // onLoad never fires and the tile would stay hidden. Reconcile on mount.
  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  function handleMove(e: MouseEvent<HTMLButtonElement>) {
    if (mode !== "premium") return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
    el.style.setProperty("--ty", "-6px");
  }

  function handleLeave(e: MouseEvent<HTMLButtonElement>) {
    const el = e.currentTarget;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--ty", "0px");
  }

  return (
    <button
      type="button"
      onClick={() => onOpen(card)}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      aria-label={`View ${card.title}`}
      className="tile tilt group relative w-full text-left"
    >
      <div className="tile-media">
        {mode === "premium" && thumb && !loaded && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumb}
            alt=""
            aria-hidden
            className="absolute inset-0 h-full w-full scale-110 object-cover blur-md"
          />
        )}
        {!loaded && <div className="skeleton absolute inset-0" />}
        {src && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={card.title}
            loading="lazy"
            decoding="async"
            ref={imgRef}
            onLoad={() => setLoaded(true)}
            className={cn("tile-fade relative", loaded && "loaded")}
          />
        )}
        {trending && (
          <span className="tile-badge">
            <IconStar size={10} className="mr-1 inline align-[-1px]" /> Trending
          </span>
        )}
        <span className="tile-overlay">
          <span className="rounded-full border border-white/50 bg-black/25 px-3 py-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-sm">
            {t("gallery.view")}
          </span>
        </span>
      </div>
      <div className="p-3 sm:p-3.5">
        <h3 className="line-clamp-2 min-h-[2.6em] font-display text-[0.98rem] font-semibold leading-snug text-wine sm:text-[1.05rem]">
          {card.title}
        </h3>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {shownTags.map((tag) => (
            <span key={tag.id} className="chip chip-tag">
              {tag.name}
            </span>
          ))}
        </div>
      </div>
    </button>
  );
}
