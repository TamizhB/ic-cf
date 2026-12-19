import { cookies } from "next/headers";
import FloatingActions from "@/components/FloatingActions";
import Hero from "@/components/Hero";
import { IconClock, IconMapPin, IconPhone } from "@/components/icons";
import HomeClient, { type HomeInitial } from "@/components/HomeClient";
import Marquee from "@/components/Marquee";
import OfferBanner from "@/components/OfferBanner";
import Reveal from "@/components/Reveal";
import Reviews from "@/components/Reviews";
import ReviewForm from "@/components/ReviewForm";
import Petals from "@/components/Petals";
import Services from "@/components/Services";
import InvitationOpening from "@/components/InvitationOpening";
import { MODE_COOKIE } from "@/lib/constants";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import {
  getActivePromotions,
  getOffer,
  listCards,
  listFunctionTypes,
  listReviews,
  listTags,
} from "@/lib/repo";
import { getSettings } from "@/lib/settings";
import type { SiteMode } from "@/lib/types";
import { isOfferActive, modeFromCookie } from "@/lib/utils";

function toList(value: unknown): string[] {
  if (typeof value !== "string" || !value.trim()) return [];
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const [cards, types, tags, promotions, offer, settings] = await Promise.all([
    listCards(),
    listFunctionTypes(false),
    listTags(false),
    getActivePromotions(),
    getOffer(),
    getSettings(),
  ]);
  const reviews = await listReviews();
  const store = await cookies();
  const mode: SiteMode = modeFromCookie(store.get(MODE_COOKIE)?.value);
  const lang = await getLang();
  const activeOffer = offer && isOfferActive(offer) ? offer : null;
  const previewOpening = sp.preview === "opening";
  const showInvitationOpening = previewOpening || !store.get("yc_invitation_opened_v1")?.value;

  const sortParam = typeof sp.sort === "string" ? sp.sort : "newest";
  const initial: HomeInitial = {
    types: toList(sp.type),
    tags: toList(sp.tag),
    q: typeof sp.q === "string" ? sp.q : "",
    sort: sortParam === "trending" || sortParam === "az" ? sortParam : "newest",
    card: typeof sp.card === "string" ? sp.card : null,
  };

  return (
    <div className={mode === "premium" ? "page-enter" : undefined}>
      {showInvitationOpening ? <InvitationOpening preview={previewOpening} /> : null}
      <Marquee items={promotions} enabled={settings.marquee.enabled} />

      <Hero settings={settings} cards={cards} lang={lang} mode={mode} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <Services lang={lang} />
        </Reveal>

        <OfferBanner offer={activeOffer} settings={settings} lang={lang} />

        <Reveal>
          <blockquote className="mx-auto mt-10 max-w-2xl text-center sm:mt-12">
            <p className="font-display text-lg italic leading-relaxed text-charcoal sm:text-xl">
              {t(lang, "quote.text")}
            </p>
            <cite className="mt-3 block text-[0.6rem] font-semibold uppercase not-italic tracking-[0.2em] text-muted">
              {t(lang, "quote.author")}
            </cite>
          </blockquote>
        </Reveal>

        <section id="gallery" className="relative mt-10 scroll-mt-28 sm:mt-14">
          <Petals
            count={16}
            groupClass="absolute inset-0 pointer-events-none"
            show={true}
          />
          <Reveal>
            <div className="text-center">
              <h2 className="section-title">{t(lang, "gallery.title")}</h2>
              <div className="flourish mt-2">
                <span className="diamond" />
              </div>
              <p className="lead mx-auto mt-2 max-w-md">{t(lang, "gallery.subtitle")}</p>
            </div>
          </Reveal>
          <div className="mt-6 sm:mt-8">
            <HomeClient
              key={`${initial.types.join(",")}|${initial.tags.join(",")}|${initial.q}|${initial.sort}|${initial.card ?? ""}`}
              cards={cards}
              types={types}
              tags={tags}
              settings={settings}
              mode={mode}
              initial={initial}
            />
          </div>
        </section>

        <Reveal>
          <Reviews reviews={reviews} lang={lang} />
        </Reveal>

        <Reveal>
          <section id="visit" className="mt-12 scroll-mt-28 sm:mt-14">
            <div className="mx-auto max-w-6xl px-0">
              <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
                <div className="hero-frame flex flex-col justify-between p-5 sm:p-7">
                  <div>
                    <p className="kicker">{t(lang, "contact.title").replace(/ \w+.*$/, "")}</p>
                    <h2 className="section-title mt-2">{t(lang, "contact.title")}</h2>
                    <div className="flourish mt-4 justify-start!">
                      <span className="diamond" />
                    </div>
                    <ul className="mt-4 space-y-3">
                      <li className="flex gap-2.5">
                        <IconMapPin size={17} className="mt-0.5 flex-none text-gold" />
                        <span className="text-sm">{settings.address}</span>
                      </li>
                      <li className="flex gap-2.5">
                        <IconClock size={17} className="mt-0.5 flex-none text-gold" />
                        <span className="text-sm">{settings.hours}</span>
                      </li>
                      <li className="flex gap-2.5">
                        <IconPhone size={17} className="mt-0.5 flex-none text-gold" />
                        <a href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`} className="text-sm hover:underline">
                          {settings.phone}
                        </a>
                      </li>
                    </ul>
                  </div>
                  <a
                    href={settings.map_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline mt-5 self-start sm:mt-6"
                  >
                    {t(lang, "contact.directions")}
                  </a>
                </div>
                <div className="hero-frame overflow-hidden p-0.5">
                  <iframe
                    src={settings.map_embed}
                    className="h-72 w-full border-0 sm:h-80"
                    loading="lazy"
                    title="Shop location"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        <Reveal>
          <div className="mt-10 mx-auto max-w-3xl">
            <ReviewForm lang={lang} />
          </div>
        </Reveal>
      </div>

      <FloatingActions settings={settings} lang={lang} />
    </div>
  );
}
