"use client";

import { useEffect, useState } from "react";

const petalStyles = [
  { width: "8px", height: "8px", duration: "16s", delay: 0 },
  { width: "10px", height: "10px", duration: "14s", delay: 0.5 },
  { width: "12px", height: "12px", duration: "18s", delay: 1 },
  { width: "6px", height: "6px", duration: "20s", delay: 1.5 },
  { width: "9px", height: "9px", duration: "15s", delay: 2 },
  { width: "11px", height: "11px", duration: "17s", delay: 2.5 },
  { width: "7px", height: "7px", duration: "19s", delay: 3 },
  { width: "5px", height: "5px", duration: "22s", delay: 3.5 },
];

export default function Petals({
  count = 16,
  groupClass = "",
  show = true,
  color1 = "rgba(212, 106, 106, 0.85)",
  color2 = "rgba(240, 200, 120, 0.85)",
}: {
  count?: number;
  groupClass?: string;
  show?: boolean;
  color1?: string;
  color2?: string;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
  }, []);

  if (!ready || !show) return null;

  return (
    <span className={`petals ${groupClass}`} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const styleIndex = i % petalStyles.length;
        const style = petalStyles[styleIndex];
        // Alternate between two colors for a layered effect
        const petalColor = i % 2 === 0 ? color1 : color2;
        return (
          <span
            key={i}
            className="petal"
            style={{
              left: `${((i * (100 / count)) + 3) % 100}%`,
              top: "-20px",
              width: style.width,
              height: style.height,
              animationDuration: style.duration,
              animationDelay: `${(i * 0.7) % 12}s`,
              background: `radial-gradient(circle at 30% 30%, ${petalColor}, ${i % 2 === 0 ? "rgba(176, 74, 74, 0.9)" : "rgba(196, 150, 60, 0.9)"})`,
              borderRadius: "50% 0 50% 50%",
            }}
          />
        );
      })}
    </span>
  );
}
