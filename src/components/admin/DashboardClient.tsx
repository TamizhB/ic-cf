"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type DragEvent } from "react";
import type { Card, Tag } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";
import {
  IconDuplicate,
  IconEdit,
  IconEye,
  IconGrip,
  IconPlus,
  IconTrash,
} from "../icons";

type Tab = "active" | "trash";

export default function DashboardClient({
  active: initialActive,
  trashed: initialTrashed,
  tags,
}: {
  active: Card[];
  trashed: Card[];
  tags: Tag[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("active");
  const [cards, setCards] = useState(initialActive);
  const [trashed, setTrashed] = useState(initialTrashed);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | "published" | "draft">("all");
  const [selected, setSelected] = useState<number[]>([]);
  const [dragId, setDragId] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setCards(initialActive);
  }, [initialActive]);
  useEffect(() => {
    setTrashed(initialTrashed);
  }, [initialTrashed]);

  const dragEnabled = search.trim() === "" && status === "all" && tab === "active";

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cards
      .filter((card) => {
        if (status !== "all" && card.status !== status) return false;
        if (!q) return true;
        const haystack = `${card.title} ${card.types.map((t) => t.name).join(" ")} ${card.tags
          .map((t) => t.name)
          .join(" ")}`.toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => {
        if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
        return b.created_at.localeCompare(a.created_at);
      });
  }, [cards, search, status]);

  const allChecked = filtered.length > 0 && filtered.every((c) => selected.includes(c.id));

  function toggleAll() {
    if (allChecked) setSelected([]);
    else setSelected(filtered.map((c) => c.id));
  }

  function toggleOne(id: number) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  async function run(action: string, body: Record<string, unknown> = {}) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/cards/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Action failed");
        return false;
      }
      return true;
    } catch {
      setError("Network error");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function bulk(action: string, tagId?: number) {
    const ok = await run("bulk", { ids: selected, action, tag_id: tagId });
    if (ok) {
      setSelected([]);
      router.refresh();
    }
  }

  async function removeCard(card: Card) {
    if (!window.confirm(`Move “${card.title}” to trash?`)) return;
    const res = await fetch(`/api/admin/cards/${card.id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
  }

  async function restoreCard(card: Card) {
    const ok = await run("bulk", { ids: [card.id], action: "restore" });
    if (ok) router.refresh();
  }

  async function purgeCard(card: Card) {
    if (!window.confirm(`Permanently delete “${card.title}”? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/cards/${card.id}?hard=1`, { method: "DELETE" });
    if (res.ok) router.refresh();
  }

  async function duplicateCard(card: Card) {
    const ok = await run(`${card.id}/duplicate`);
    if (ok) router.refresh();
  }

  async function togglePublish(card: Card) {
    const ok = await run("bulk", {
      ids: [card.id],
      action: card.status === "published" ? "unpublish" : "publish",
    });
    if (ok) router.refresh();
  }

  function onDrop(e: DragEvent<HTMLTableRowElement>, targetId: number) {
    e.preventDefault();
    if (dragId === null || dragId === targetId) {
      setDragId(null);
      setDragOver(null);
      return;
    }
    const ids = filtered.map((c) => c.id);
    const from = ids.indexOf(dragId);
    const to = ids.indexOf(targetId);
    if (from < 0 || to < 0) {
      setDragId(null);
      setDragOver(null);
      return;
    }
    const next = [...ids];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setCards((prev) => {
      const order = new Map(next.map((id, i) => [id, i]));
      return prev
        .map((c) => ({ ...c, sort_order: order.get(c.id) ?? c.sort_order }))
        .sort((a, b) => a.sort_order - b.sort_order);
    });
    setDragId(null);
    setDragOver(null);
    run("reorder", { ids: next });
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex rounded-md border border-gold/50 bg-white p-0.5 text-sm font-semibold">
          <button
            type="button"
            onClick={() => setTab("active")}
            className={cn("rounded px-3 py-1.5", tab === "active" ? "bg-maroon text-ivory" : "text-muted")}
          >
            Active ({cards.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("trash")}
            className={cn("rounded px-3 py-1.5", tab === "trash" ? "bg-maroon text-ivory" : "text-muted")}
          >
            Trash ({trashed.length})
          </button>
        </div>

        {tab === "active" && (
          <>
            <div className="relative flex-1 min-w-[200px]">
              <input
                className="input"
                placeholder="Search title, type or tag"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="select w-auto!"
              value={status}
              onChange={(e) => setStatus(e.target.value as typeof status)}
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            <Link href="/admin-ctr-ctr/cards/new" className="btn btn-primary py-2!">
              <IconPlus size={16} /> New card
            </Link>
          </>
        )}
      </div>

      {selected.length > 0 && tab === "active" && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-md border border-gold/50 bg-white/90 p-3 text-sm shadow-sm">
          <span className="font-semibold text-maroon">{selected.length} selected</span>
          <button type="button" className="btn btn-outline px-3! py-1.5! text-xs" disabled={busy} onClick={() => bulk("publish")}>
            Publish
          </button>
          <button type="button" className="btn btn-outline px-3! py-1.5! text-xs" disabled={busy} onClick={() => bulk("unpublish")}>
            Unpublish
          </button>
          <select
            className="select w-auto! py-1.5! text-xs"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) bulk("add_tag", Number(e.target.value));
              e.target.value = "";
            }}
          >
            <option value="">Add tag…</option>
            {tags.map((tag) => (
              <option key={tag.id} value={tag.id}>
                {tag.name}
              </option>
            ))}
          </select>
          <button type="button" className="btn btn-outline px-3! py-1.5! text-xs text-red-700!" disabled={busy} onClick={() => bulk("delete")}>
            Delete
          </button>
          <button type="button" className="btn btn-ghost px-3! py-1.5! text-xs" onClick={() => setSelected([])}>
            Clear
          </button>
        </div>
      )}

      {error && (
        <div className="mb-4 rounded border border-red-300 bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {tab === "active" ? (
        <div className="overflow-x-auto rounded-md border border-charcoal/10">
          <table className="table">
            <thead>
              <tr>
                <th className="w-10">
                  <input type="checkbox" checked={allChecked} onChange={toggleAll} aria-label="Select all" className="h-4 w-4 accent-[#6B1E2E]" />
                </th>
                <th>Card</th>
                <th>Types</th>
                <th>Tags</th>
                <th>Status</th>
                <th>Added</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((card) => (
                <tr
                  key={card.id}
                  draggable={dragEnabled}
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = "move";
                    setDragId(card.id);
                  }}
                  onDragOver={(e) => {
                    if (!dragEnabled) return;
                    e.preventDefault();
                    setDragOver(card.id);
                  }}
                  onDrop={(e) => onDrop(e, card.id)}
                  onDragEnd={() => {
                    setDragId(null);
                    setDragOver(null);
                  }}
                  className={cn(
                    dragId === card.id && "dragging",
                    dragOver === card.id && dragId !== card.id && "drag-over",
                  )}
                >
                  <td className="w-10">
                    {dragEnabled && (
                      <span title="Drag to reorder" className="mr-1 inline-block cursor-grab text-muted">
                        <IconGrip size={16} />
                      </span>
                    )}
                    <input
                      type="checkbox"
                      checked={selected.includes(card.id)}
                      onChange={() => toggleOne(card.id)}
                      aria-label={`Select ${card.title}`}
                      className="h-4 w-4 accent-[#6B1E2E]"
                    />
                  </td>
                  <td>
                    <div className="flex items-center gap-3">
                      {card.cover_image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={card.cover_image} alt="" className="h-12 w-9 flex-none rounded border border-charcoal/10 object-cover" />
                      ) : (
                        <span className="h-12 w-9 flex-none rounded bg-muted/20" />
                      )}
                      <div className="min-w-0">
                        <Link href={`/admin-ctr-ctr/cards/${card.id}/edit`} className="block max-w-[220px] truncate font-semibold text-maroon hover:underline">
                          {card.title}
                        </Link>
                        <span className="block text-xs text-muted">/{card.slug}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="flex max-w-[160px] flex-wrap gap-1">
                      {card.types.map((t) => (
                        <span key={t.id} className="badge">{t.name}</span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <div className="flex max-w-[160px] flex-wrap gap-1">
                      {card.tags.map((t) => (
                        <span key={t.id} className="badge badge-draft">{t.name}</span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <span className={cn("badge", card.status === "published" ? "badge-published" : "badge-draft")}>
                      {card.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap text-xs text-muted">{formatDate(card.created_at)}</td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <Link href={`/?card=${card.slug}`} target="_blank" className="icon-btn" title="View">
                        <IconEye size={16} />
                      </Link>
                      <Link href={`/admin-ctr-ctr/cards/${card.id}/edit`} className="icon-btn" title="Edit">
                        <IconEdit size={16} />
                      </Link>
                      <button type="button" className="icon-btn" title="Duplicate" onClick={() => duplicateCard(card)}>
                        <IconDuplicate size={16} />
                      </button>
                      <button
                        type="button"
                        className="rounded border border-gold/50 px-2 py-1 text-[0.68rem] font-bold text-maroon transition hover:bg-gold/15"
                        title={card.status === "published" ? "Unpublish" : "Publish"}
                        onClick={() => togglePublish(card)}
                      >
                        {card.status === "published" ? "Unpublish" : "Publish"}
                      </button>
                      <button type="button" className="icon-btn hover:text-red-700!" title="Delete" onClick={() => removeCard(card)}>
                        <IconTrash size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-muted">
                    No cards found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-charcoal/10">
          <table className="table">
            <thead>
              <tr>
                <th>Card</th>
                <th>Status</th>
                <th>Deleted</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {trashed.map((card) => (
                <tr key={card.id}>
                  <td>{card.title}</td>
                  <td>
                    <span className={cn("badge", card.status === "published" ? "badge-published" : "badge-draft")}>
                      {card.status}
                    </span>
                  </td>
                  <td className="text-xs text-muted">{formatDate(card.deleted_at)}</td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button type="button" className="btn btn-outline px-3! py-1.5! text-xs" onClick={() => restoreCard(card)}>
                        Restore
                      </button>
                      <button type="button" className="btn btn-outline px-3! py-1.5! text-xs text-red-700!" onClick={() => purgeCard(card)}>
                        <IconTrash size={14} /> Delete forever
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {trashed.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-sm text-muted">
                    Trash is empty.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
