"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CARDS_PER_PAGE } from "@/lib/constants";
import type { Card, FunctionType, ShopSettings, SiteMode, Tag } from "@/lib/types";
import { buildWhatsAppLink } from "@/lib/utils";
import CardTile from "./CardTile";
import Lightbox from "./Lightbox";
import {
  ActiveChips,
  FilterControls,
  FilterSheet,
  FilterSidebar,
  type SortKey,
} from "./Filters";
import { IconFilter, IconSearch, IconWhatsApp } from "./icons";
import { useLang } from "./LangProvider";

export interface HomeInitial {
  types: string[];
  tags: string[];
  q: string;
  sort: SortKey;
  card: string | null;
}

interface HomeClientProps {
  cards: Card[];
  types: FunctionType[];
  tags: Tag[];
  settings: ShopSettings;
  mode: SiteMode;
  initial: HomeInitial;
}

function sortCards(list: Card[], sort: SortKey): Card[] {
  const arr = [...list];
  if (sort === "az") {
    arr.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sort === "trending") {
    arr.sort((a, b) => {
      const at = a.tags.some((t) => t.slug === "trending") ? 1 : 0;
      const bt = b.tags.some((t) => t.slug === "trending") ? 1 : 0;
      if (at !== bt) return bt - at;
      if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
      return b.created_at.localeCompare(a.created_at);
    });
  } else {
    arr.sort((a, b) => {
      if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
      if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
      return b.created_at.localeCompare(a.created_at);
    });
  }
  return arr;
}

export default function HomeClient({
  cards,
  types,
  tags,
  settings,
  mode,
  initial,
}: HomeClientProps) {
  const router = useRouter();
  const [selectedTypes, setSelectedTypes] = useState<string[]>(initial.types);
  const [selectedTags, setSelectedTags] = useState<string[]>(initial.tags);
  const [query, setQuery] = useState(initial.q);
  const [sort, setSort] = useState<SortKey>(initial.sort);
  const [visible, setVisible] = useState(CARDS_PER_PAGE);
  const [lightboxSlug, setLightboxSlug] = useState<string | null>(initial.card);
  const [sheetOpen, setSheetOpen] = useState(false);
  const t = useLang().t;

  const toggle = (list: string[], slug: string) =>
    list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug];

  const clearAll = () => {
    setSelectedTypes([]);
    setSelectedTags([]);
    setQuery("");
    setSort("newest");
  };

  // Keep the URL shareable: /?type=wedding&tag=classic&card=slug
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedTypes.length) params.set("type", selectedTypes.join(","));
    if (selectedTags.length) params.set("tag", selectedTags.join(","));
    if (query.trim()) params.set("q", query.trim());
    if (sort !== "newest") params.set("sort", sort);
    if (lightboxSlug) params.set("card", lightboxSlug);
    const qs = params.toString();
    router.replace(qs ? `/?${qs}` : "/", { scroll: false });
  }, [router, selectedTypes, selectedTags, query, sort, lightboxSlug]);

  useEffect(() => {
    setVisible(CARDS_PER_PAGE);
  }, [selectedTypes, selectedTags, query, sort]);

  useEffect(() => {
    if (initial.types.length || initial.tags.length || initial.q) {
      document.getElementById("gallery")?.scrollIntoView({ behavior: "auto", block: "start" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const typeCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const card of cards) {
      for (const type of card.types) {
        map[type.slug] = (map[type.slug] || 0) + 1;
      }
    }
    return map;
  }, [cards]);

  const tagCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const card of cards) {
      for (const tag of card.tags) {
        map[tag.slug] = (map[tag.slug] || 0) + 1;
      }
    }
    return map;
  }, [cards]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = cards.filter((card) => {
      if (
        selectedTypes.length > 0 &&
        !card.types.some((t) => selectedTypes.includes(t.slug))
      )
        return false;
      if (selectedTags.length > 0 && !card.tags.some((t) => selectedTags.includes(t.slug)))
        return false;
      if (q) {
        const haystack = [
          card.title,
          card.description,
          ...card.types.map((t) => t.name),
          ...card.tags.map((t) => t.name),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
    return sortCards(list, sort);
  }, [cards, selectedTypes, selectedTags, query, sort]);

  const visibleList = filtered.slice(0, visible);
  const activeFilterCount = selectedTypes.length + selectedTags.length + (query.trim() ? 1 : 0);

  const filterProps = {
    types,
    tags,
    typeCounts,
    tagCounts,
    selectedTypes,
    selectedTags,
    query,
    sort,
    onToggleType: (slug: string) => setSelectedTypes((s) => toggle(s, slug)),
    onToggleTag: (slug: string) => setSelectedTags((s) => toggle(s, slug)),
    onQuery: setQuery,
    onSort: setSort,
    onClear: clearAll,
  };

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[16rem_1fr] xl:grid-cols-[17rem_1fr]">
        <FilterSidebar {...filterProps} />

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted">{t("gallery.showing").replace("{count}", String(filtered.length))}</p>

            <label className="flex items-center gap-2 text-sm text-muted">
              <span className="hidden sm:inline">{t("filters.sortBy")}</span>
              <select
                className="select w-auto! min-w-[9.5rem] rounded-full! py-1.5! pl-3.5! pr-8! text-sm"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                aria-label={t("filters.sortBy")}
              >
                <option value="newest">{t("filters.newest")}</option>
                <option value="trending">{t("filters.trending")}</option>
                <option value="az">{t("filters.az")}</option>
              </select>
            </label>
          </div>

          <ActiveChips
            types={types}
            tags={tags}
            selectedTypes={selectedTypes}
            selectedTags={selectedTags}
            count={filtered.length}
            onRemoveType={(slug) => setSelectedTypes((s) => toggle(s, slug))}
            onRemoveTag={(slug) => setSelectedTags((s) => toggle(s, slug))}
            onClear={clearAll}
          />

          <div className="mt-3 flex items-center gap-2 lg:hidden">
            <div className="relative flex-1">
              <IconSearch
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                className="input rounded-full! pl-10!"
                placeholder={t("filters.searchPlaceholder")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={t("filters.search")}
              />
            </div>
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="relative flex h-10 w-10 flex-none items-center justify-center rounded-full border border-maroon/25 bg-white text-maroon"
              aria-label={t("filters.refine")}
            >
              <IconFilter size={17} />
              {activeFilterCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-[0.62rem] font-bold text-wine">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          <div className="mt-4 sm:mt-5">
            {visibleList.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                {visibleList.map((card) => (
                  <CardTile
                    key={card.id}
                    card={card}
                    mode={mode}
                    onOpen={(c) => setLightboxSlug(c.slug)}
                  />
                ))}
              </div>
            ) : (
              <div className="panel-card px-6 py-14 text-center">
                <div className="font-display text-xl font-semibold text-maroon">
                  {t("gallery.empty")}
                </div>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                  {t("gallery.emptyHint")}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button type="button" className="btn btn-outline" onClick={clearAll}>
                    {t("gallery.clearFilters")}
                  </button>
                  <a
                    href={buildWhatsAppLink(
                      settings.whatsapp,
                      `Hello ${settings.shop_name}! I'm looking for a custom invitation design.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                  >
                    <IconWhatsApp size={17} /> {t("gallery.askWhatsApp")}
                  </a>
                </div>
              </div>
            )}
          </div>

          {filtered.length > visible && (
            <div className="mt-8 text-center">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setVisible((v) => v + CARDS_PER_PAGE)}
              >
                {t("gallery.loadMore").replace("{remaining}", String(filtered.length - visible))}
              </button>
            </div>
          )}
        </div>
      </div>

      <FilterSheet open={sheetOpen} onClose={() => setSheetOpen(false)}>
        <FilterControls {...filterProps} />
      </FilterSheet>

      {lightboxSlug && (
        <Lightbox
          cards={filtered}
          slug={lightboxSlug}
          settings={settings}
          onClose={() => setLightboxSlug(null)}
          onNavigate={(slug) => setLightboxSlug(slug)}
        />
      )}
    </>
  );
}
