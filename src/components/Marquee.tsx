"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Promotion } from "@/lib/types";
import { promotionHref } from "@/lib/utils";
import { useReducedMotion } from "./hooks";

function MarqueeContent({ item }: { item: Promotion }) {
  return (
    <>
      <span className="marquee-dot" />
      <span>{item.text}</span>
    </>
  );
}

export default function Marquee({
  items,
  enabled,
}: {
  items: Promotion[];
  enabled: boolean;
}) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!reduced || items.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % items.length), 3500);
    return () => clearInterval(id);
  }, [reduced, items.length]);

  if (!enabled || items.length === 0) return null;

  if (reduced) {
    const item = items[index % items.length];
    const href = promotionHref(item.link_type, item.link_target);
    return (
      <div className="marquee-shell mx-auto max-w-7xl px-3! sm:px-5! lg:px-7!">
        <div className="marquee" role="region" aria-label="Shop announcements">
          <div className="flex justify-center py-1 text-sm">
            {href ? (
              <Link href={href} className="marquee-item">
                <MarqueeContent item={item} />
              </Link>
            ) : (
              <span className="marquee-item">
                <MarqueeContent item={item} />
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  const doubled = [...items, ...items];
  return (
    <div className="marquee-shell mx-auto max-w-7xl px-3! sm:px-5! lg:px-7!">
      <div className="marquee" role="region" aria-label="Shop announcements">
        <div className="marquee-track">
          {doubled.map((item, i) => {
            const href = promotionHref(item.link_type, item.link_target);
            if (href) {
              return (
                <Link key={`${item.id}-${i}`} href={href} className="marquee-item">
                  <MarqueeContent item={item} />
                </Link>
              );
            }
            return (
              <span key={`${item.id}-${i}`} className="marquee-item">
                <MarqueeContent item={item} />
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
