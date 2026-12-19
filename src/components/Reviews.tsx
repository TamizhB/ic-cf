"use client";

import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import type { Review } from "@/lib/types";
import { IconChevronRight, IconStar } from "./icons";

function Avatar({ name, accent }: { name: string; accent: string }) {
  const initial = (name.trim().charAt(0) || "?").toUpperCase();
  return (
    <span
      className="flex h-8 w-8 flex-none items-center justify-center rounded-full font-display text-sm font-semibold"
      style={{ background: accent, color: "#fffdf4" }}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}

function hashColor(str: string): string {
  let h = 7;
  for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  const palette = ["#1C5754", "#6B1A2C", "#B08A4A", "#8A9A4C", "#7F5C29", "#5F6B9D"];
  const idx = ((h >>> 0) % palette.length + palette.length) % palette.length;
  return palette[idx];
}

export default function Reviews({ reviews, lang }: { reviews: Review[]; lang: Lang }) {
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 3;
  const [loading, setLoading] = useState(false);
  const visible = reviews.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const [expanded, setExpanded] = useState<number | null>(null);

  if (!reviews.length) return null;

  const total = reviews.length;
  const shown = page * PAGE_SIZE + visible.length;

  return (
    <section className="mt-10 sm:mt-14" aria-label="What our customers say">
      <h2 className="section-title text-center">{t(lang, "reviews.title")}</h2>
      <div className="mx-auto mt-2 text-center text-[0.85rem] font-semibold tracking-[0.18em] uppercase text-muted sm:text-xs">
        {t(lang, "reviews.summary")} · {total} review{total > 1 ? "s" : ""}
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((review) => (
          <div
            key={review.id}
            className="panel-card group flex h-[15.5rem] flex-col px-5 pb-5 pt-4 sm:px-6"
          >
            <Avatar name={review.name} accent={hashColor(review.name)} />
            <div className="mt-3">
              <span className="block font-display text-sm font-semibold text-maroon">{review.name}</span>
              {review.location && (
                <span className="mt-0.5 block text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-muted">
                  {review.location}
                </span>
              )}
            </div>
            <div className="mt-1.5 flex gap-0.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <IconStar key={i} size={14} className={i <= review.rating ? "text-gold" : "text-charcoal/20"} />
              ))}
            </div>
            <div className="mt-3 flex-1">
              <p className={`text-sm leading-relaxed text-charcoal ${expanded === review.id ? "" : "line-clamp-4"}`}>
                {review.text}
              </p>
              <button
                type="button"
                className="mt-2 flex items-center gap-1 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-gold hover:underline"
                onClick={() => setExpanded((v) => (v === review.id ? null : review.id))}
              >
                {expanded === review.id ? t(lang, "reviews.readLess") : t(lang, "reviews.readMore")}
                <IconChevronRight size={13} className={`transition-transform ${expanded === review.id ? "rotate-180" : ""}`} />
              </button>
            </div>
          </div>
        ))}
      </div>
      {shown < total && (
        <div className="mt-6 text-center">
          <button
            type="button"
            className="btn btn-outline"
            disabled={loading}
            onClick={() => {
              setLoading(true);
              setTimeout(() => {
                setPage(p => p + 1);
                setLoading(false);
              }, 80);
            }}
          >
            {t(lang, "reviews.loadMore")} ({total - shown})
          </button>
        </div>
      )}
    </section>
  );
}
