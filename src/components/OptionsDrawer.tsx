"use client";

import Link from "next/link";
import { useEffect } from "react";
import { MODE_COOKIE } from "@/lib/constants";
import { LANG_COOKIE, LANGUAGES, t, type Lang } from "@/lib/i18n";
import type { ShopSettings, SiteMode } from "@/lib/types";
import { buildWhatsAppLink } from "@/lib/utils";
import {
  IconMapPin,
  IconPhone,
  IconWhatsApp,
  IconX,
} from "./icons";

export default function OptionsDrawer({
  open,
  onClose,
  settings,
  mode,
  lang,
}: {
  open: boolean;
  onClose: () => void;
  settings: ShopSettings;
  mode: SiteMode;
  lang: Lang;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  function setLang(code: string) {
    if (code === lang) return;
    document.cookie = `${LANG_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
    window.location.reload();
  }

  function setMode(next: SiteMode) {
    if (next === mode) return;
    document.cookie = `${MODE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    window.location.reload();
  }

  const wa = buildWhatsAppLink(settings.whatsapp, `Hello ${settings.shop_name}!`);
  const tel = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;

  const links = [
    { href: "/", label: t(lang, "nav.home"), external: false },
    { href: "/#gallery", label: t(lang, "nav.collection"), external: false },
    { href: "/contact", label: t(lang, "nav.contact"), external: false },
  ];

  return (
    <>
      <button
        type="button"
        aria-label={t(lang, "menu.close")}
        onClick={onClose}
        className="menu-backdrop"
      />
      <div
        className="menu-sheet lg:left-auto lg:right-7 lg:w-[24rem]"
        role="dialog"
        aria-modal="true"
        aria-label={t(lang, "menu.title")}
      >
        <div className="flex items-center justify-between px-3 pb-1 pt-2">
          <span className="menu-label">{t(lang, "menu.title")}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, "menu.close")}
            className="icon-btn"
          >
            <IconX size={16} />
          </button>
        </div>

        <nav className="mt-1" aria-label="Menu">
          {links.map((link) =>
            link.external ? (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="menu-row"
              >
                {link.label}
              </a>
            ) : (
              <Link key={link.href} href={link.href} onClick={onClose} className="menu-row">
                {link.label}
              </Link>
            ),
          )}
          <a href={tel} onClick={onClose} className="menu-row">
            <span className="flex items-center gap-2.5">
              <IconPhone size={16} className="text-maroon" />
              {t(lang, "lightbox.call")}
            </span>
            <span className="text-xs font-medium normal-case tracking-normal text-muted">
              {settings.phone}
            </span>
          </a>
        </nav>

        <div className="menu-panel">
          <p className="menu-label">{t(lang, "menu.display")}</p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-charcoal">
                {t(lang, mode === "premium" ? "mode.premium" : "mode.lite")}
              </p>
              <p className="mt-0.5 text-[0.72rem] leading-snug text-muted">
                {t(lang, mode === "premium" ? "menu.displayPremium" : "menu.displayLite")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMode(mode === "premium" ? "lite" : "premium")}
              aria-pressed={mode === "premium"}
              aria-label={t(lang, "menu.display")}
              className="mode-switch flex-none"
            >
              <span className="mode-switch-track" data-on={mode === "premium"}>
                <span className="mode-switch-knob" />
              </span>
            </button>
          </div>
        </div>

        <div className="menu-panel">
          <p className="menu-label">{t(lang, "menu.language")}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLang(l.code)}
                aria-pressed={l.code === lang}
                className={`chip ${l.code === lang ? "chip-active" : ""}`}
              >
                {l.native}
              </button>
            ))}
          </div>
        </div>

        <div className="px-3 pb-3 pt-1">
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="btn btn-primary w-full"
          >
            <IconWhatsApp size={17} />
            {t(lang, "contact.whatsapp")}
          </a>
          <div className="mt-3 flex items-start gap-2 text-[0.74rem] leading-snug text-muted">
            <IconMapPin size={14} className="mt-0.5 flex-none text-gold" />
            <span>{settings.address}</span>
          </div>
        </div>
      </div>
    </>
  );
}
