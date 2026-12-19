"use client";

import { MODE_COOKIE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { SiteMode } from "@/lib/types";

export default function ModeToggle({ mode, compact = false }: { mode: SiteMode; compact?: boolean }) {
  const next: SiteMode = mode === "premium" ? "lite" : "premium";

  function toggle() {
    document.cookie = `${MODE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    try {
      localStorage.setItem(MODE_COOKIE, next);
    } catch {
      /* ignore */
    }
    document.documentElement.dataset.mode = next;
    // Full reload so the server picks up the new cookie (router.refresh
    // does not re-read cookies reliably in the App Router).
    window.location.reload();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={mode === "premium"}
      title={mode === "premium" ? "Switch to Lite mode" : "Switch to Premium mode"}
      className={cn(
        "group inline-flex items-center gap-1 rounded-full border border-gold/60 bg-white/70 px-1.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-wider text-maroon transition hover:border-gold sm:px-2 sm:py-1 sm:text-[0.7rem]",
        compact && "px-1 py-0.5",
      )}
    >
      <span className={cn(mode === "lite" ? "text-maroon" : "text-muted")}>Lite</span>
      <span
        className={cn(
          "relative h-3.5 w-7 rounded-full transition-colors sm:h-4 sm:w-8",
          mode === "premium" ? "bg-maroon" : "bg-muted/40",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-2.5 w-2.5 rounded-full bg-gold transition-all sm:h-3 sm:w-3",
            mode === "premium" ? "left-4" : "left-0.5",
          )}
        />
      </span>
      <span className={cn(mode === "premium" ? "text-maroon" : "text-muted")}>
        Premium
      </span>
    </button>
  );
}
