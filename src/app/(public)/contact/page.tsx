import type { Metadata } from "next";
import type { ReactNode } from "react";
import ContactForm from "@/components/ContactForm";
import Reveal from "@/components/Reveal";
import {
  IconClock,
  IconExternal,
  IconMail,
  IconMapPin,
  IconPhone,
  IconWhatsApp,
} from "@/components/icons";
import { listFunctionTypes } from "@/lib/repo";
import { getSettings } from "@/lib/settings";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { buildWhatsAppLink } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact Us & Visit Shop",
  description:
    "Reach the shop by phone, WhatsApp or email, and find directions to visit us in person.",
};

function InfoCard({
  icon,
  title,
  lines,
  href,
}: {
  icon: ReactNode;
  title: string;
  lines: string[];
  href?: string;
}) {
  const inner = (
    <div className="hero-frame flex h-full items-start gap-3 p-4 transition hover:border-gold">
      <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-maroon text-gold">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block font-display text-base font-semibold text-maroon">{title}</span>
        {lines.map((line, i) => (
          <span key={i} className="block break-words text-sm text-muted">
            {line}
          </span>
        ))}
      </span>
    </div>
  );
  if (!href) return inner;
  return (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
      {inner}
    </a>
  );
}

export default async function ContactPage() {
  const [settings, types] = await Promise.all([getSettings(), listFunctionTypes(false)]);
  const lang = await getLang();
  const wa = buildWhatsAppLink(settings.whatsapp, `Hello ${settings.shop_name}!`);
  const tel = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-32 pt-4 sm:px-6 sm:py-12">
      <Reveal>
        <div className="text-center">
          <div className="ornament justify-center">
            <span className="diamond" />
          </div>
          <h1 className="mt-3 font-display text-3xl font-semibold text-maroon sm:text-4xl">
            {t(lang, "contact.title")}
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted">
            {t(lang, "contact.subtitle")}
          </p>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <Reveal variant="left">
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoCard icon={<IconPhone size={18} />} title={t(lang, "contact.phone")} lines={[settings.phone]} href={tel} />
              <InfoCard
                icon={<IconWhatsApp size={18} />}
                title={t(lang, "contact.whatsapp")}
                lines={[t(lang, "contact.whatsappHint")]}
                href={wa}
              />
              <InfoCard
                icon={<IconMail size={18} />}
                title={t(lang, "contact.email")}
                lines={[settings.email]}
                href={`mailto:${settings.email}`}
              />
              <InfoCard icon={<IconClock size={18} />} title={t(lang, "contact.hours")} lines={[settings.hours]} />
            </div>

            <div className="hero-frame flex items-start gap-3 p-5">
              <IconMapPin size={22} className="mt-0.5 flex-none text-gold" />
              <div>
                <h3 className="font-display text-lg font-semibold text-maroon">{t(lang, "contact.address")}</h3>
                <p className="mt-1 text-sm text-muted">{settings.address}</p>
              </div>
            </div>

            <div className="map-frame">
              <iframe
                src={settings.map_embed}
                className="h-72 w-full border-0"
                loading="lazy"
                title="Shop location"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <a
              href={settings.map_link}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary w-full"
            >
              {t(lang, "contact.directions")} <IconExternal size={16} />
            </a>
          </div>
        </Reveal>

        <Reveal variant="right">
          <div className="hero-frame p-6">
            <h2 className="font-display text-2xl font-semibold text-maroon">{t(lang, "contact.enquiryTitle")}</h2>
            <p className="mt-1 text-sm text-muted">
              {t(lang, "contact.enquiryNote")}
            </p>
            <ContactForm types={types} lang={lang} />
            <p className="mt-4 text-xs text-muted">
              {t(lang, "contact.privacy")}
            </p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
