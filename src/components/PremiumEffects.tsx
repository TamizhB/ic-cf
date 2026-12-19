"use client";

import { useEffect } from "react";
import type { SiteMode } from "@/lib/types";

/**
 * Premium-only ambient effects: a soft cursor glow and lightweight parallax
 * on decorative layers marked with [data-parallax]. In lite mode this is a
 * no-op, which keeps the page cheap on ordinary connections.
 */
export default function PremiumEffects({ mode }: { mode: SiteMode }) {
  useEffect(() => {
    if (mode !== "premium") return;

    let cleanupGlow: (() => void) | undefined;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (fine) {
      const glow = document.createElement("div");
      glow.className = "cursor-glow";
      glow.style.left = "-400px";
      glow.style.top = "-400px";
      document.body.appendChild(glow);
      const move = (e: MouseEvent) => {
        glow.style.left = `${e.clientX}px`;
        glow.style.top = `${e.clientY}px`;
      };
      window.addEventListener("mousemove", move, { passive: true });
      cleanupGlow = () => {
        window.removeEventListener("mousemove", move);
        glow.remove();
      };
    }

    const layers = Array.from(
      document.querySelectorAll<HTMLElement>("[data-parallax]"),
    );
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const vh = window.innerHeight;
        for (const el of layers) {
          const speed = parseFloat(el.dataset.parallax || "0.2");
          const rect = el.getBoundingClientRect();
          const offset = (rect.top + rect.height / 2 - vh / 2) * speed;
          el.style.transform = `translateY(${offset.toFixed(1)}px)`;
        }
      });
    };
    if (layers.length) {
      update();
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
    }

    return () => {
      cleanupGlow?.();
      if (layers.length) {
        cancelAnimationFrame(raf);
        window.removeEventListener("scroll", update);
        window.removeEventListener("resize", update);
      }
    };
  }, [mode]);

  return null;
}
