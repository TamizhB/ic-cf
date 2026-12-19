import Link from "next/link";
import { t, type Lang } from "@/lib/i18n";
import type { ShopSettings } from "@/lib/types";
import {
  IconClock,
  IconFacebook,
  IconInstagram,
  IconMail,
  IconMapPin,
  IconPhone,
  IconYouTube,
} from "./icons";

export default function Footer({ settings, lang = "en" }: { settings: ShopSettings; lang?: Lang }) {
  const year = new Date().getFullYear();
  const socials = [
    { href: settings.social.instagram, label: "Instagram", Icon: IconInstagram },
    { href: settings.social.facebook, label: "Facebook", Icon: IconFacebook },
    { href: settings.social.youtube, label: "YouTube", Icon: IconYouTube },
  ].filter((s) => Boolean(s.href));

  return (
    <footer className="mt-16 border-t border-gold/40 bg-maroon text-ivory">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 sm:py-12 lg:px-8 md:grid-cols-3">
        <div>
          <div className="font-display text-xl font-semibold text-gold">{settings.shop_name}</div>
          <p className="mt-1 text-sm text-ivory/80">{settings.shop_tagline}</p>
          <div className="ornament mt-5 justify-start!">
            <span className="diamond" />
          </div>
          {socials.length > 0 && (
            <div className="mt-5 flex gap-3">
              {socials.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/50 text-gold transition hover:bg-gold hover:text-maroon"
                >
                  <Icon size={17} />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="text-sm">
          <h3 className="font-display text-lg font-semibold text-gold">{t(lang, "footer.visitUs")}</h3>
          <ul className="mt-3 space-y-3 text-ivory/85">
            <li className="flex gap-2.5">
              <IconMapPin size={17} className="mt-0.5 flex-none text-gold" />
              <span>{settings.address}</span>
            </li>
            <li className="flex gap-2.5">
              <IconClock size={17} className="mt-0.5 flex-none text-gold" />
              <span>{settings.hours}</span>
            </li>
            <li className="flex gap-2.5">
              <IconMail size={17} className="mt-0.5 flex-none text-gold" />
              <a href={`mailto:${settings.email}`} className="hover:text-gold">
                {settings.email}
              </a>
            </li>
            <li className="flex gap-2.5">
              <IconPhone size={17} className="mt-0.5 flex-none text-gold" />
              <a href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`} className="hover:text-gold">
                {settings.phone}
              </a>
            </li>
          </ul>
        </div>

        <div className="text-sm">
          <h3 className="font-display text-lg font-semibold text-gold">{t(lang, "footer.explore")}</h3>
          <ul className="mt-3 space-y-2 text-ivory/85">
            <li>
              <Link href="/" className="hover:text-gold">
                {t(lang, "footer.home")}
              </Link>
            </li>
            <li>
              <Link href="/proofread" className="hover:text-gold">
                {t(lang, "footer.proofread")}
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-gold">
                {t(lang, "footer.contact")}
              </Link>
            </li>
            <li>
              <a href={settings.map_link} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
                {t(lang, "footer.directions")}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gold/25 py-4 text-center text-xs text-ivory/70">
        © {year} {settings.shop_name}. {t(lang, "footer.rights")}
      </div>
    </footer>
  );
}
