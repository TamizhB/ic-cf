"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import type { Card, CardImage, CardSpec, CardStatus, FunctionType, Tag } from "@/lib/types";
import { cn, slugify } from "@/lib/utils";
import { IconPlus, IconTrash, IconUpload, IconX } from "../icons";

interface PendingFile {
  file: File;
  url: string;
}

export default function CardForm({
  card,
  types,
  tags,
  shopName,
}: {
  card?: Card | null;
  types: FunctionType[];
  tags: Tag[];
  shopName: string;
}) {
  const router = useRouter();
  const editing = Boolean(card);
  const fileInput = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(card?.title ?? "");
  const [slug, setSlug] = useState(card?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(card));
  const [description, setDescription] = useState(card?.description ?? "");
  const [specs, setSpecs] = useState<CardSpec[]>(card?.specs ?? []);
  const [typeIds, setTypeIds] = useState<number[]>(card?.types.map((t) => t.id) ?? []);
  const [tagIds, setTagIds] = useState<number[]>(card?.tags.map((t) => t.id) ?? []);
  const [isFeatured, setIsFeatured] = useState(card?.is_featured ?? false);
  const [status, setStatus] = useState<CardStatus>(card?.status ?? "draft");
  const [images, setImages] = useState<CardImage[]>(card?.images ?? []);
  const [pending, setPending] = useState<PendingFile[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      for (const p of pending) URL.revokeObjectURL(p.url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalImages = images.length + pending.length;

  function onTitle(value: string) {
    setTitle(value);
    if (!slugEdited) setSlug(slugify(value));
  }

  function addFiles(files: FileList | File[] | null) {
    if (!files) return;
    const room = 6 - totalImages;
    if (room <= 0) {
      setError("A card can have at most 6 images.");
      return;
    }
    const accepted = Array.from(files)
      .filter((f) => ["image/jpeg", "image/png", "image/webp"].includes(f.type))
      .slice(0, room);
    if (accepted.length === 0) {
      setError("Only JPG, PNG or WebP images are allowed.");
      return;
    }
    setError("");
    setPending((prev) => [
      ...prev,
      ...accepted.map((file) => ({ file, url: URL.createObjectURL(file) })),
    ]);
  }

  function removePending(index: number) {
    setPending((prev) => {
      URL.revokeObjectURL(prev[index].url);
      return prev.filter((_, i) => i !== index);
    });
  }

  async function removeImage(image: CardImage) {
    if (!card) {
      setImages((prev) => prev.filter((img) => img.id !== image.id));
      return;
    }
    const res = await fetch(`/api/admin/cards/${card.id}/images/${image.id}`, {
      method: "DELETE",
    });
    const json = (await res.json().catch(() => ({}))) as { card?: Card };
    if (res.ok && json.card) setImages(json.card.images);
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOver(false);
    addFiles(e.dataTransfer.files);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!title.trim()) return setError("Title is required.");
    if (typeIds.length === 0) return setError("Choose at least one function type.");
    if (totalImages === 0) return setError("Add at least one image.");

    setSaving(true);
    const headers = { "Content-Type": "application/json" };
    try {
      let cardId = card?.id ?? null;
      let currentImages = images;

      if (!cardId) {
        const res = await fetch("/api/admin/cards", {
          method: "POST",
          headers,
          body: JSON.stringify({
            title,
            slug,
            description,
            specs,
            images: [],
            is_featured: isFeatured,
            status: "draft",
            type_ids: typeIds,
            tag_ids: tagIds,
          }),
        });
        const json = (await res.json().catch(() => ({}))) as { card?: Card; error?: string };
        if (!res.ok || !json.card) throw new Error(json.error || "Could not create card");
        cardId = json.card.id;
      }

      if (pending.length > 0 && cardId) {
        const fd = new FormData();
        for (const p of pending) fd.append("files", p.file);
        fd.append("watermark", shopName);
        const res = await fetch(`/api/admin/cards/${cardId}/images`, {
          method: "POST",
          body: fd,
        });
        const json = (await res.json().catch(() => ({}))) as { card?: Card; error?: string };
        if (!res.ok || !json.card) throw new Error(json.error || "Image upload failed");
        currentImages = json.card.images;
      }

      const res = await fetch(`/api/admin/cards/${cardId}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({
          title,
          slug,
          description,
          specs,
          images: currentImages,
          is_featured: isFeatured,
          status,
          type_ids: typeIds,
          tag_ids: tagIds,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Could not save card");

      router.push("/admin-ctr-ctr");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const toggleId = (list: number[], id: number) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <section className="rounded-md border border-gold/40 bg-white/80 p-5">
          <h2 className="font-display text-lg font-semibold text-maroon">Details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="title">Title *</label>
              <input
                id="title"
                className="input"
                value={title}
                maxLength={80}
                onChange={(e) => onTitle(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="slug">Slug</label>
              <div className="flex gap-2">
                <input
                  id="slug"
                  className="input"
                  value={slug}
                  maxLength={90}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlug(e.target.value);
                  }}
                />
                <button
                  type="button"
                  className="btn btn-outline px-3!"
                  title="Regenerate from title"
                  onClick={() => {
                    setSlug(slugify(title));
                    setSlugEdited(false);
                  }}
                >
                  Auto
                </button>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <label className="label" htmlFor="description">Description</label>
            <textarea
              id="description"
              className="textarea"
              value={description}
              maxLength={600}
              onChange={(e) => setDescription(e.target.value)}
            />
            <p className="mt-1 text-right text-xs text-muted">{description.length}/600</p>
          </div>
          <div className="mt-2">
</div>
        </section>

        <section className="rounded-md border border-gold/40 bg-white/80 p-5">
          <h2 className="font-display text-lg font-semibold text-maroon">Specifications</h2>
          <p className="mt-1 text-xs text-muted">Optional key-value details such as size, paper and finish.</p>
          <div className="mt-4 space-y-2">
            {specs.map((spec, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  className="input"
                  placeholder="Size"
                  value={spec.key}
                  maxLength={60}
                  onChange={(e) =>
                    setSpecs((prev) => prev.map((s, j) => (j === i ? { ...s, key: e.target.value } : s)))
                  }
                />
                <input
                  className="input"
                  placeholder='7" x 5"'
                  value={spec.value}
                  maxLength={160}
                  onChange={(e) =>
                    setSpecs((prev) => prev.map((s, j) => (j === i ? { ...s, value: e.target.value } : s)))
                  }
                />
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setSpecs((prev) => prev.filter((_, j) => j !== i))}
                  aria-label="Remove specification"
                >
                  <IconX size={16} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn btn-outline px-3! py-1.5! text-xs"
              onClick={() => setSpecs((prev) => [...prev, { key: "", value: "" }])}
            >
              <IconPlus size={14} /> Add specification
            </button>
          </div>
        </section>

        <section className="rounded-md border border-gold/40 bg-white/80 p-5">
          <h2 className="font-display text-lg font-semibold text-maroon">Images *</h2>
          <p className="mt-1 text-xs text-muted">
            Up to 6 images. The first image is the cover. JPG, PNG or WebP, max 10 MB each.
          </p>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            className={cn(
              "mt-4 flex flex-col items-center justify-center rounded-md border-2 border-dashed px-4 py-8 text-center transition",
              dragOver ? "border-gold bg-gold/10" : "border-charcoal/25 bg-ivory/60",
            )}
          >
            <IconUpload size={26} className="text-gold" />
            <p className="mt-2 text-sm text-muted">Drag images here, or</p>
            <button
              type="button"
              className="btn btn-outline mt-3 px-3! py-1.5! text-xs"
              onClick={() => fileInput.current?.click()}
            >
              Choose files
            </button>
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </div>

          {totalImages > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {images.map((image, i) => (
                <div key={image.id} className="group relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image.thumb || image.url} alt={image.alt || title} className="h-28 w-full rounded border border-charcoal/15 object-cover" />
                  {i === 0 && <span className="badge absolute left-1 top-1">Cover</span>}
                  <button
                    type="button"
                    onClick={() => removeImage(image)}
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-red-700 shadow opacity-0 transition group-hover:opacity-100"
                    aria-label="Remove image"
                  >
                    <IconTrash size={13} />
                  </button>
                </div>
              ))}
              {pending.map((p, i) => (
                <div key={p.url} className="group relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt="" className="h-28 w-full rounded border border-charcoal/15 object-cover" />
                  {images.length + i === 0 && <span className="badge absolute left-1 top-1">Cover</span>}
                  <button
                    type="button"
                    onClick={() => removePending(i)}
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-red-700 shadow opacity-0 transition group-hover:opacity-100"
                    aria-label="Remove image"
                  >
                    <IconTrash size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="space-y-5">
        <section className="rounded-md border border-gold/40 bg-white/80 p-5">
          <h2 className="font-display text-lg font-semibold text-maroon">Function types *</h2>
          <div className="mt-3 space-y-1.5">
            {types.map((type) => (
              <label key={type.id} className="flex cursor-pointer items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[#6B1E2E]"
                  checked={typeIds.includes(type.id)}
                  onChange={() => setTypeIds((prev) => toggleId(prev, type.id))}
                />
                {type.name}
              </label>
            ))}
          </div>

          <h2 className="mt-6 font-display text-lg font-semibold text-maroon">Tags</h2>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <button
                key={tag.id}
                type="button"
                className={cn("chip", tagIds.includes(tag.id) && "chip-active")}
                onClick={() => setTagIds((prev) => toggleId(prev, tag.id))}
              >
                {tag.name}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-md border border-gold/40 bg-white/80 p-5">
          <h2 className="font-display text-lg font-semibold text-maroon">Publishing</h2>
          <label className="mt-3 flex cursor-pointer items-center justify-between gap-3 text-sm">
            <span>Featured on top</span>
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#6B1E2E]"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
          </label>
          <label className="label mt-4" htmlFor="status">Status</label>
          <select
            id="status"
            className="select"
            value={status}
            onChange={(e) => setStatus(e.target.value as CardStatus)}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
          <p className="mt-2 text-xs text-muted">Only published cards appear on the public site.</p>
        </section>

        {error && (
          <div className="rounded border border-red-300 bg-red-50 px-4 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="flex gap-2">
          <button type="submit" className="btn btn-primary flex-1" disabled={saving}>
            {saving ? "Saving…" : editing ? "Save changes" : "Create card"}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => router.push("/admin-ctr-ctr")}>
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}
