"use client";

import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import type { ShopSettings } from "@/lib/types";
import { buildWhatsAppLink } from "@/lib/utils";
import { IconPhone, IconWhatsApp } from "./icons";

function HomeIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 9.5 10 3l7 6.5V17H3z" />
      <path d="M7 17v2.5h10V17z" />
    </svg>
  );
}

function SuitcaseIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="5" y="3" width="14" height="17" rx="2" />
      <path d="M8 11h8" />
      <path d="M7 17h10z" />
    </svg>
  );
}

export default function FloatingActions({ settings, lang }: { settings: ShopSettings; lang: Lang }) {
  const wa = buildWhatsAppLink(settings.whatsapp, `Hello ${settings.shop_name}!`);
  const tel = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;

  return (
    <div className="mobile-dock md:hidden" role="navigation" aria-label={t(lang, "menu.options")}>
      <Link href="/" className="dock-item">
        <span className="flex items-center justify-center"><HomeIcon size={20} /></span>
        <span>{t(lang, "nav.home")}</span>
      </Link>
      <Link href="/#gallery" className="dock-item">
        <span className="flex items-center justify-center"><SuitcaseIcon size={20} /></span>
        <span>{t(lang, "nav.collection")}</span>
      </Link>
      <span className="dock-item dock-item--wa">
        <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="dock-circle pulse-ring" style={{ background: "var(--c-primary)" }}>
          <IconWhatsApp size={22} color="#fff" />
        </a>
        <span>{t(lang, "lightbox.enquire")}</span>
      </span>
      <a href={tel} className="dock-item">
        <span className="flex items-center justify-center"><IconPhone size={20} /></span>
        <span>{t(lang, "lightbox.call")}</span>
      </a>
      <a href={settings.map_link} target="_blank" rel="noopener noreferrer" className="dock-item">
        <span className="flex items-center justify-center"><SuitcaseIcon size={20} /></span>
        <span>{t(lang, "nav.visitShop")}</span>
      </a>
    </div>
  );
}
