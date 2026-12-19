"use client";

import { useState, type ReactNode } from "react";
import type { FunctionType, Tag } from "@/lib/types";
import { cn } from "@/lib/utils";
import { IconSearch, IconX } from "./icons";
import { useLang } from "./LangProvider";

export type SortKey = "newest" | "trending" | "az";

export interface FilterProps {
  types: FunctionType[];
  tags: Tag[];
  typeCounts: Record<string, number>;
  tagCounts: Record<string, number>;
  selectedTypes: string[];
  selectedTags: string[];
  query: string;
  sort: SortKey;
  onToggleType: (slug: string) => void;
  onToggleTag: (slug: string) => void;
  onQuery: (value: string) => void;
  onSort: (value: SortKey) => void;
  onClear: () => void;
}

export function FilterControls(props: FilterProps) {
  const t = useLang().t;
  const {
    types,
    tags,
    typeCounts,
    tagCounts,
    selectedTypes,
    selectedTags,
    query,
    sort,
    onToggleType,
    onToggleTag,
    onQuery,
    onSort,
    onClear,
  } = props;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="filter-heading">{t("filters.search")}</h3>
        <div className="relative mt-3">
          <IconSearch
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            id="filter-search"
            className="input rounded-lg! pl-9!"
            placeholder={t("filters.searchPlaceholder")}
            value={query}
            onChange={(e) => onQuery(e.target.value)}
          />
        </div>
      </div>

      <div>
        <h3 className="filter-heading">{t("filters.functionType")}</h3>
        <div className="mt-2">
          {types.map((type) => (
            <label key={type.id} className="filter-check">
              <input
                type="checkbox"
                checked={selectedTypes.includes(type.slug)}
                onChange={() => onToggleType(type.slug)}
              />
              <span>{type.name}</span>
              <span className="count">{typeCounts[type.slug] ?? 0}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="filter-heading">{t("filters.tags")}</h3>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <button
              key={tag.id}
              type="button"
              onClick={() => onToggleTag(tag.slug)}
              aria-pressed={selectedTags.includes(tag.slug)}
              className={cn("chip", selectedTags.includes(tag.slug) && "chip-active")}
            >
              {tag.name}
              <span className="chip-count">({tagCounts[tag.slug] ?? 0})</span>
            </button>
          ))}
        </div>
      </div>

      <div className="lg:hidden">
        <h3 className="filter-heading">{t("filters.sortBy")}</h3>
        <select
          id="filter-sort"
          className="select mt-3"
          value={sort}
          onChange={(e) => onSort(e.target.value as SortKey)}
        >
          <option value="newest">{t("filters.newest")}</option>
          <option value="trending">{t("filters.trending")}</option>
          <option value="az">{t("filters.az")}</option>
        </select>
      </div>

      <button type="button" onClick={onClear} className="btn btn-ghost w-full justify-start! px-0! text-sm">
        {t("filters.clearAll")}
      </button>
    </div>
  );
}

export function FilterSidebar(props: FilterProps) {
  const t = useLang().t;
  const [open, setOpen] = useState(true);

  return (
    <aside className="hidden lg:block">
      <div className="filter-card sticky top-24">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-3 text-left"
          aria-expanded={open}
          aria-controls="desktop-filter-controls"
        >
          <span>
            <span className="filter-heading block">{t("filters.refine")}</span>
            <span className="mt-1 block text-xs text-muted">
              {open ? "Hide filters" : "Show filters"}
            </span>
          </span>
          <span
            className={cn(
              "inline-flex h-8 w-8 flex-none items-center justify-center rounded-full border border-maroon/15 text-maroon transition-transform",
              open ? "rotate-180" : "rotate-0",
            )}
            aria-hidden="true"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        </button>

        {open && (
          <div id="desktop-filter-controls" className="mt-5">
            <FilterControls {...props} />
          </div>
        )}
      </div>
    </aside>
  );
}

export function FilterSheet({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const t = useLang().t;
  if (!open) return null;
  return (
    <div className="lg:hidden">
      <div className="sheet-backdrop" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={t("filters.refine")}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-maroon">{t("filters.refine")}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t("menu.close")}>
            <IconX size={18} />
          </button>
        </div>
        {children}
        <button type="button" className="btn btn-primary mt-5 w-full" onClick={onClose}>
          {t("filters.showResults")}
        </button>
      </div>
    </div>
  );
}

export function ActiveChips({
  types,
  tags,
  selectedTypes,
  selectedTags,
  onRemoveType,
  onRemoveTag,
  onClear,
}: {
  types: FunctionType[];
  tags: Tag[];
  selectedTypes: string[];
  selectedTags: string[];
  onRemoveType: (slug: string) => void;
  onRemoveTag: (slug: string) => void;
  onClear: () => void;
  count?: number;
}) {
  const t = useLang().t;
  const has = selectedTypes.length > 0 || selectedTags.length > 0;
  if (!has) return null;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {selectedTypes.map((slug) => {
        const type = types.find((t) => t.slug === slug);
        if (!type) return null;
        return (
          <button key={slug} type="button" className="chip chip-active" onClick={() => onRemoveType(slug)}>
            {type.name} <IconX size={12} />
          </button>
        );
      })}
      {selectedTags.map((slug) => {
        const tag = tags.find((t) => t.slug === slug);
        if (!tag) return null;
        return (
          <button key={slug} type="button" className="chip chip-active" onClick={() => onRemoveTag(slug)}>
            {tag.name} <IconX size={12} />
          </button>
        );
      })}
      <button
        type="button"
        onClick={onClear}
        className="text-xs font-semibold text-maroon underline-offset-2 hover:underline"
      >
        {t("filters.clearAll")}
      </button>
    </div>
  );
}
