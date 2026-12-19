"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FunctionType, Tag } from "@/lib/types";
import { cn } from "@/lib/utils";
import { IconCheck, IconEdit, IconPlus, IconTrash, IconX } from "../icons";

async function api(path: string, init?: RequestInit): Promise<any> {
  const res = await fetch(path, init);
  const json = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    const err = new Error(json.error || "Request failed") as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return json;
}

const headers = { "Content-Type": "application/json" };

export default function TaxonomyClient({
  types: initialTypes,
  tags: initialTags,
}: {
  types: FunctionType[];
  tags: Tag[];
}) {
  const router = useRouter();
  const [types, setTypes] = useState(initialTypes);
  const [tags, setTags] = useState(initialTags);
  const [newType, setNewType] = useState("");
  const [newTag, setNewTag] = useState("");
  const [editing, setEditing] = useState<{ kind: "type" | "tag"; id: number } | null>(null);
  const [editName, setEditName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function fail(err: unknown) {
    setError(err instanceof Error ? err.message : "Something went wrong");
  }

  async function add(kind: "type" | "tag", name: string) {
    if (!name.trim()) return;
    setBusy(true);
    setError("");
    try {
      if (kind === "type") {
        const { type } = await api("/api/admin/types", {
          method: "POST",
          headers,
          body: JSON.stringify({ name: name.trim() }),
        });
        setTypes((prev) => [...prev, type].sort((a, b) => a.sort_order - b.sort_order));
        setNewType("");
      } else {
        const { tag } = await api("/api/admin/tags", {
          method: "POST",
          headers,
          body: JSON.stringify({ name: name.trim() }),
        });
        setTags((prev) => [...prev, tag].sort((a, b) => a.sort_order - b.sort_order));
        setNewTag("");
      }
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  async function saveEdit() {
    if (!editing) return;
    setBusy(true);
    setError("");
    try {
      const base = editing.kind === "type" ? "/api/admin/types/" : "/api/admin/tags/";
      await api(`${base}${editing.id}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ name: editName.trim() }),
      });
      if (editing.kind === "type") {
        setTypes((p) =>
          p.map((item) => (item.id === editing.id ? { ...item, name: editName.trim() } : item)),
        );
      } else {
        setTags((p) =>
          p.map((item) => (item.id === editing.id ? { ...item, name: editName.trim() } : item)),
        );
      }
      setEditing(null);
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  async function toggleVisible(kind: "type" | "tag", item: FunctionType | Tag) {
    setError("");
    try {
      const base = kind === "type" ? "/api/admin/types/" : "/api/admin/tags/";
      await api(`${base}${item.id}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ is_visible: !item.is_visible }),
      });
      const apply = (list: (FunctionType | Tag)[]) =>
        list.map((x) => (x.id === item.id ? { ...x, is_visible: !item.is_visible } : x));
      if (kind === "type") setTypes((p) => apply(p) as FunctionType[]);
      else setTags((p) => apply(p) as Tag[]);
    } catch (err) {
      fail(err);
    }
  }

  async function move(kind: "type" | "tag", index: number, dir: -1 | 1) {
    const list = kind === "type" ? types : tags;
    const target = index + dir;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    if (kind === "type") setTypes(next as FunctionType[]);
    else setTags(next as Tag[]);
    setError("");
    try {
      await api(`/api/admin/${kind === "type" ? "types" : "tags"}/reorder`, {
        method: "POST",
        headers,
        body: JSON.stringify({ ids: (next as { id: number }[]).map((x) => x.id) }),
      });
    } catch (err) {
      fail(err);
      if (kind === "type") setTypes(list as FunctionType[]);
      else setTags(list as Tag[]);
    }
  }

  async function remove(kind: "type" | "tag", item: FunctionType | Tag) {
    setError("");
    try {
      await api(`/api/admin/${kind === "type" ? "types" : "tags"}/${item.id}`, {
        method: "DELETE",
      });
    } catch (err) {
      const e = err as Error & { status?: number };
      if (e.status === 409) {
        if (!window.confirm(`"${item.name}" is used by cards. Remove it from those cards and delete?`)) return;
        await api(`/api/admin/${kind === "type" ? "types" : "tags"}/${item.id}?force=1`, {
          method: "DELETE",
        });
      } else {
        fail(err);
        return;
      }
    }
    if (kind === "type") setTypes((p) => p.filter((x) => x.id !== item.id));
    else setTags((p) => p.filter((x) => x.id !== item.id));
    router.refresh();
  }

  function startEdit(kind: "type" | "tag", item: { id: number; name: string }) {
    setEditing({ kind, id: item.id });
    setEditName(item.name);
  }

  const renderRow = (
    kind: "type" | "tag",
    item: FunctionType | Tag,
    index: number,
    total: number,
  ) => {
    const isEditing = editing?.kind === kind && editing.id === item.id;
    return (
      <div
        key={item.id}
        className="flex items-center gap-2 rounded border border-charcoal/10 bg-white px-3 py-2"
      >
        <span
          className={cn(
            "h-2 w-2 flex-none rounded-full",
            item.is_visible ? "bg-green-600" : "bg-muted/50",
          )}
          title={item.is_visible ? "Visible" : "Hidden"}
        />
        {isEditing ? (
          <input
            className="input py-1!"
            value={editName}
            autoFocus
            onChange={(e) => setEditName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveEdit();
              if (e.key === "Escape") setEditing(null);
            }}
          />
        ) : (
          <span className="flex-1 text-sm font-medium text-charcoal">{item.name}</span>
        )}
        {"is_system" in item && item.is_system ? (
          <span className="badge">system</span>
        ) : null}
        {isEditing ? (
          <>
            <button type="button" className="icon-btn" onClick={saveEdit} aria-label="Save">
              <IconCheck size={15} />
            </button>
            <button type="button" className="icon-btn" onClick={() => setEditing(null)} aria-label="Cancel">
              <IconX size={15} />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="icon-btn"
              disabled={index === 0}
              onClick={() => move(kind, index, -1)}
              aria-label="Move up"
            >
              ↑
            </button>
            <button
              type="button"
              className="icon-btn"
              disabled={index === total - 1}
              onClick={() => move(kind, index, 1)}
              aria-label="Move down"
            >
              ↓
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => startEdit(kind, item)}
              aria-label="Rename"
            >
              <IconEdit size={15} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => toggleVisible(kind, item)}
              aria-label={item.is_visible ? "Hide" : "Show"}
              title={item.is_visible ? "Hide" : "Show"}
            >
              {item.is_visible ? "●" : "○"}
            </button>
            <button
              type="button"
              className="icon-btn hover:text-red-700!"
              onClick={() => remove(kind, item)}
              aria-label="Delete"
            >
              <IconTrash size={15} />
            </button>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {error && (
        <div className="rounded border border-red-300 bg-red-50 px-4 py-2 text-sm text-red-700 lg:col-span-2">
          {error}
        </div>
      )}

      <section className="rounded-md border border-gold/40 bg-white/70 p-5">
        <h2 className="font-display text-lg font-semibold text-maroon">Function Types</h2>
        <p className="mt-1 text-xs text-muted">Shown in the public filter sidebar.</p>
        <div className="mt-4 space-y-2">{types.map((t, i) => renderRow("type", t, i, types.length))}</div>
        <div className="mt-4 flex gap-2">
          <input
            className="input"
            placeholder="New function type"
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add("type", newType))}
          />
          <button
            type="button"
            className="btn btn-primary px-3!"
            disabled={busy}
            onClick={() => add("type", newType)}
          >
            <IconPlus size={16} />
          </button>
        </div>
      </section>

      <section className="rounded-md border border-gold/40 bg-white/70 p-5">
        <h2 className="font-display text-lg font-semibold text-maroon">Tags</h2>
        <p className="mt-1 text-xs text-muted">
          Trending and New Arrival are system tags shown as badges on tiles.
        </p>
        <div className="mt-4 space-y-2">{tags.map((t, i) => renderRow("tag", t, i, tags.length))}</div>
        <div className="mt-4 flex gap-2">
          <input
            className="input"
            placeholder="New tag"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add("tag", newTag))}
          />
          <button
            type="button"
            className="btn btn-primary px-3!"
            disabled={busy}
            onClick={() => add("tag", newTag)}
          >
            <IconPlus size={16} />
          </button>
        </div>
      </section>
    </div>
  );
}
