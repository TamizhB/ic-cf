"use client";

import { useEffect, useState } from "react";
import { IconChevronLeft } from "./icons";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    setIsPremium(document.documentElement.dataset.mode === "premium");
    const update = () => setVisible(window.scrollY > 400);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  if (!isPremium) return null;

  return (
    <button
      type="button"
      aria-label="Back to top"
      className={`back-to-top ${visible ? "visible" : ""}`}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/60 bg-maroon text-gold shadow-lg transition hover:bg-gold hover:text-maroon">
        <IconChevronLeft size={20} className="rotate-90" />
      </span>
    </button>
  );
}
