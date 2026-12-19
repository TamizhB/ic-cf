"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { MODE_COOKIE } from "@/lib/constants";
import { t, type Lang } from "@/lib/i18n";
import { buildWhatsAppLink } from "@/lib/utils";
import type { ShopSettings, SiteMode } from "@/lib/types";
import OptionsDrawer from "./OptionsDrawer";
import { IconMenu, IconWhatsApp } from "./icons";

export default function Header({
  settings,
  mode,
  lang,
}: {
  settings: ShopSettings;
  mode: SiteMode;
  lang: Lang;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const waHref = buildWhatsAppLink(settings.whatsapp, `Hello ${settings.shop_name}!`);

  const links = [
    { href: "/", label: t(lang, "nav.home") },
    { href: "/#gallery", label: t(lang, "nav.collection") },
    { href: "/contact", label: t(lang, "nav.contact") },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  function toggleMode() {
    const next: SiteMode = mode === "premium" ? "lite" : "premium";
    document.cookie = `${MODE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    window.location.reload();
  }

  return (
    <>
      <header className="site-header">
        <div className="mx-auto max-w-7xl px-3 sm:px-5 lg:px-7">
          <div className="header-pill">
            <Link
              href="/"
              className="flex min-w-0 flex-1 items-center lg:flex-none"
              title={settings.shop_name}
            >
              {/* Wordmark and lotus taken directly from the shop's own logo */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/logo-wordmark.png"
                alt="Yazhini Cards & Prints"
                className="brand-logo-wordmark"
              />
            </Link>

            <nav className="ml-auto hidden items-center gap-0.5 lg:flex" aria-label="Primary">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={isActive(link.href) ? "nav-link nav-link-active" : "nav-link"}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex flex-none items-center gap-1.5 lg:ml-3">
              <button
                type="button"
                onClick={toggleMode}
                aria-pressed={mode === "premium"}
                aria-label={`${t(lang, "menu.display")}: ${t(lang, mode === "premium" ? "mode.premium" : "mode.lite")}`}
                className="mode-switch hidden sm:inline-flex"
              >
                <span className="mode-switch-label">
                  {t(lang, mode === "premium" ? "mode.premium" : "mode.lite")}
                </span>
                <span className="mode-switch-track" data-on={mode === "premium"}>
                  <span className="mode-switch-knob" />
                </span>
              </button>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                className="icon-round"
              >
                <IconWhatsApp size={18} />
              </a>

              <button
                type="button"
                aria-label={t(lang, "menu.options")}
                aria-expanded={open}
                aria-haspopup="dialog"
                onClick={() => setOpen((v) => !v)}
                className="icon-round"
              >
                <IconMenu size={18} />
              </button>
            </div>
          </div>
        </div>

        <OptionsDrawer
          open={open}
          onClose={() => setOpen(false)}
          settings={settings}
          mode={mode}
          lang={lang}
        />
      </header>
    </>
  );
}
