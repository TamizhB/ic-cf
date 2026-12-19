"use client";

import { useEffect, useState } from "react";

function rand(n: number) {
  return Math.random() * n;
}

export default function Sparks({
  count = 16,
  show = true,
  groupClass = "absolute inset-0 pointer-events-none",
}: {
  count?: number;
  show?: boolean;
  groupClass?: string;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
  }, []);

  if (!ready || !show) return null;

  const now = Date.now();

  const items = Array.from({ length: count }).map((_, i) => ({
    kind: i % 4 === 3 ? "ribbon" : "spark",
    left: `${rand(100).toFixed(1)}%`,
    top: `${rand(100).toFixed(1)}%`,
    delay: `${rand(6).toFixed(2)}s`,
    duration: `${8 + rand(8)}s`,
    rotation: `rotate(${rand(360)}deg)`,
    gold: i % 2 === 0,
  }));

  return (
    <span className={`sparks ${groupClass}`} aria-hidden="true">
      {items.map((item, i) =>
        item.kind === "ribbon" ? (
          <span
            key={i}
            className="spark-ribbon"
            style={{
              left: item.left,
              top: item.top,
              animationDelay: item.delay,
              animationDuration: item.duration,
              transform: `translate(-50%, ${item.rotation})`,
            }}
          />
        ) : (
          <span
            key={i}
            className={`spark ${item.gold ? "spark-gold" : "spark-metal"}`}
            style={{
              left: item.left,
              top: item.top,
              animationDelay: item.delay,
              animationDuration: item.duration,
            }}
          />
        ),
      )}
    </span>
  );
}
