"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { FeaturedOffer, MarqueeSpeed, Promotion, ShopSettings } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  IconCheck,
  IconEdit,
  IconPlus,
  IconTrash,
  IconUpload,
  IconX,
} from "../icons";

const headers = { "Content-Type": "application/json" };

interface FormState {
  text: string;
  link_type: Promotion["link_type"];
  link_target: string;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
}

const emptyForm: FormState = {
  text: "",
  link_type: "none",
  link_target: "",
  starts_at: "",
  ends_at: "",
  is_active: true,
};

function toDateInput(iso: string | null): string {
  return iso ? iso.slice(0, 10) : "";
}

export default function PromotionsClient({
  promotions: initialPromotions,
  offer: initialOffer,
  settings,
  cardSlugs,
}: {
  promotions: Promotion[];
  offer: FeaturedOffer | null;
  settings: ShopSettings;
  cardSlugs: string[];
}) {
  const router = useRouter();
  const [promotions, setPromotions] = useState(initialPromotions);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [offer, setOffer] = useState<FeaturedOffer>(
    initialOffer ?? {
      id: 0,
      title: "",
      description: "",
      image: "",
      button_label: "Enquire now",
      link: "/contact",
      starts_at: null,
      ends_at: null,
      is_active: false,
    },
  );
  const [marqueeEnabled, setMarqueeEnabled] = useState(settings.marquee.enabled);
  const [marqueeSpeed, setMarqueeSpeed] = useState<MarqueeSpeed>(settings.marquee.speed);
  const offerImageInput = useRef<HTMLInputElement>(null);

  function fail(err: unknown) {
    setError(err instanceof Error ? err.message : "Something went wrong");
  }

  async function savePromotion() {
    setBusy(true);
    setError("");
    try {
      const payload = {
        text: form.text,
        link_type: form.link_type,
        link_target: form.link_target,
        starts_at: form.starts_at
          ? new Date(`${form.starts_at}T00:00:00`).toISOString()
          : null,
        ends_at: form.ends_at
          ? new Date(`${form.ends_at}T23:59:59`).toISOString()
          : null,
        is_active: form.is_active,
      };
      if (editingId) {
        const res = await fetch(`/api/admin/promotions/${editingId}`, {
          method: "PATCH",
          headers,
          body: JSON.stringify(payload),
        });
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) throw new Error(json.error || "Could not save");
        setPromotions((prev) =>
          prev.map((p) =>
            p.id === editingId
              ? {
                  ...p,
                  ...payload,
                  starts_at: payload.starts_at,
                  ends_at: payload.ends_at,
                }
              : p,
          ),
        );
      } else {
        const res = await fetch("/api/admin/promotions", {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        });
        const json = (await res.json().catch(() => ({}))) as {
          promotion?: Promotion;
          error?: string;
        };
        if (!res.ok || !json.promotion) throw new Error(json.error || "Could not create");
        setPromotions((prev) => [...prev, json.promotion as Promotion]);
      }
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  async function removePromotion(promotion: Promotion) {
    if (!window.confirm("Delete this message?")) return;
    setError("");
    try {
      await fetch(`/api/admin/promotions/${promotion.id}`, { method: "DELETE" });
      setPromotions((prev) => prev.filter((p) => p.id !== promotion.id));
    } catch (err) {
      fail(err);
    }
  }

  async function togglePromotion(promotion: Promotion) {
    setError("");
    try {
      await fetch(`/api/admin/promotions/${promotion.id}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ ...promotion, is_active: !promotion.is_active }),
      });
      setPromotions((prev) =>
        prev.map((p) => (p.id === promotion.id ? { ...p, is_active: !p.is_active } : p)),
      );
    } catch (err) {
      fail(err);
    }
  }

  async function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= promotions.length) return;
    const next = [...promotions];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setPromotions(next);
    setError("");
    try {
      await fetch("/api/admin/promotions/reorder", {
        method: "POST",
        headers,
        body: JSON.stringify({ ids: next.map((p) => p.id) }),
      });
    } catch (err) {
      setPromotions(promotions);
      fail(err);
    }
  }

  function startEdit(promotion: Promotion) {
    setEditingId(promotion.id);
    setForm({
      text: promotion.text,
      link_type: promotion.link_type,
      link_target: promotion.link_target,
      starts_at: toDateInput(promotion.starts_at),
      ends_at: toDateInput(promotion.ends_at),
      is_active: promotion.is_active,
    });
    setShowForm(true);
  }

  async function uploadOfferImage(file: File) {
    setError("");
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !json.url) throw new Error(json.error || "Upload failed");
      setOffer((prev) => ({ ...prev, image: json.url as string }));
    } catch (err) {
      fail(err);
    }
  }

  async function saveOffer() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/offer", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          title: offer.title,
          description: offer.description,
          image: offer.image,
          button_label: offer.button_label,
          link: offer.link,
          starts_at: offer.starts_at,
          ends_at: offer.ends_at,
          is_active: offer.is_active,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Could not save offer");
      router.refresh();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  async function saveMarquee() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers,
        body: JSON.stringify({ ...settings, marquee: { enabled: marqueeEnabled, speed: marqueeSpeed } }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Could not save");
      router.refresh();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  const previewItems = promotions.length
    ? promotions
    : [{ id: 0, text: "Your announcement appears here", link_type: "none", link_target: "", starts_at: null, ends_at: null, sort_order: 0, is_active: true }];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {error && (
        <div className="rounded border border-red-300 bg-red-50 px-4 py-2 text-sm text-red-700 lg:col-span-2">
          {error}
        </div>
      )}

      <section className="rounded-md border border-gold/40 bg-white/70 p-5 lg:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-maroon">Marquee</h2>
            <p className="text-xs text-muted">Scrolling announcements below the header.</p>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[#6B1E2E]"
                checked={marqueeEnabled}
                onChange={(e) => setMarqueeEnabled(e.target.checked)}
              />
              Enabled
            </label>
            <select
              className="select w-auto! py-1.5! text-sm"
              value={marqueeSpeed}
              onChange={(e) => setMarqueeSpeed(e.target.value as MarqueeSpeed)}
            >
              <option value="slow">Slow</option>
              <option value="normal">Normal</option>
              <option value="fast">Fast</option>
            </select>
            <button type="button" className="btn btn-outline px-3! py-1.5! text-xs" disabled={busy} onClick={saveMarquee}>
              Save
            </button>
          </div>
        </div>
        <div className="marquee mt-4" aria-hidden>
          <div
            className="marquee-track"
            style={{ animationDuration: `${marqueeSpeed === "slow" ? 42 : marqueeSpeed === "fast" ? 16 : 28}s` }}
          >
            {[...previewItems, ...previewItems].map((item, i) => (
              <span key={i} className="marquee-item">
                <span className="marquee-dot" />
                {item.text}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-md border border-gold/40 bg-white/70 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-maroon">Messages</h2>
          <button
            type="button"
            className="btn btn-outline px-3! py-1.5! text-xs"
            onClick={() => {
              setEditingId(null);
              setForm(emptyForm);
              setShowForm((v) => !v);
            }}
          >
            <IconPlus size={14} /> Add message
          </button>
        </div>

        {showForm && (
          <div className="mt-4 space-y-3 rounded border border-gold/40 bg-ivory/60 p-4">
            <div>
              <label className="label">Message (max 140)</label>
              <input
                className="input"
                maxLength={140}
                value={form.text}
                onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))}
                placeholder="Festive offer: 10% off above 200 cards"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label">Link</label>
                <select
                  className="select"
                  value={form.link_type}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, link_type: e.target.value as Promotion["link_type"] }))
                  }
                >
                  <option value="none">No link</option>
                  <option value="card">Card</option>
                  <option value="filter">Filtered view</option>
                  <option value="contact">Contact page</option>
                  <option value="external">External URL</option>
                </select>
              </div>
              <div>
                <label className="label">Target</label>
                {form.link_type === "card" ? (
                  <select
                    className="select"
                    value={form.link_target}
                    onChange={(e) => setForm((f) => ({ ...f, link_target: e.target.value }))}
                  >
                    <option value="">Choose a card…</option>
                    {cardSlugs.map((slug) => (
                      <option key={slug} value={slug}>
                        {slug}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    className="input"
                    value={form.link_target}
                    onChange={(e) => setForm((f) => ({ ...f, link_target: e.target.value }))}
                    placeholder={
                      form.link_type === "filter"
                        ? "type=wedding&tag=classic"
                        : form.link_type === "external"
                          ? "https://…"
                          : "—"
                    }
                    disabled={form.link_type === "none" || form.link_type === "contact"}
                  />
                )}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label">Starts</label>
                <input
                  type="date"
                  className="input"
                  value={form.starts_at}
                  onChange={(e) => setForm((f) => ({ ...f, starts_at: e.target.value }))}
                />
              </div>
              <div>
                <label className="label">Ends</label>
                <input
                  type="date"
                  className="input"
                  value={form.ends_at}
                  onChange={(e) => setForm((f) => ({ ...f, ends_at: e.target.value }))}
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[#6B1E2E]"
                checked={form.is_active}
                onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
              />
              Active
            </label>
            <div className="flex gap-2">
              <button type="button" className="btn btn-primary px-3! py-1.5! text-xs" disabled={busy} onClick={savePromotion}>
                <IconCheck size={14} /> {editingId ? "Save changes" : "Add message"}
              </button>
              <button
                type="button"
                className="btn btn-ghost px-3! py-1.5! text-xs"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
              >
                <IconX size={14} /> Cancel
              </button>
            </div>
          </div>
        )}

        <div className="mt-4 space-y-2">
          {promotions.length === 0 && (
            <p className="text-sm text-muted">No messages yet.</p>
          )}
          {promotions.map((promotion, index) => (
            <div
              key={promotion.id}
              className={cn(
                "flex items-start gap-2 rounded border px-3 py-2",
                promotion.is_active ? "border-gold/50 bg-white" : "border-charcoal/10 bg-white/60 opacity-70",
              )}
            >
              <span className="flex-1 text-sm text-charcoal">{promotion.text}</span>
              <div className="flex flex-none items-center gap-1">
                <button type="button" className="icon-btn" disabled={index === 0} onClick={() => move(index, -1)} aria-label="Move up">↑</button>
                <button type="button" className="icon-btn" disabled={index === promotions.length - 1} onClick={() => move(index, 1)} aria-label="Move down">↓</button>
                <button type="button" className="icon-btn" onClick={() => startEdit(promotion)} aria-label="Edit"><IconEdit size={15} /></button>
                <button
                  type="button"
                  className={cn("icon-btn", promotion.is_active ? "text-green-700" : "text-muted")}
                  onClick={() => togglePromotion(promotion)}
                  aria-label={promotion.is_active ? "Disable" : "Enable"}
                  title={promotion.is_active ? "Disable" : "Enable"}
                >
                  {promotion.is_active ? "●" : "○"}
                </button>
                <button type="button" className="icon-btn hover:text-red-700!" onClick={() => removePromotion(promotion)} aria-label="Delete"><IconTrash size={15} /></button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-md border border-gold/40 bg-white/70 p-5">
        <h2 className="font-display text-lg font-semibold text-maroon">Featured Offer banner</h2>
        <p className="text-xs text-muted">Shown under the marquee when active and within its dates.</p>
        <div className="mt-4 space-y-3">
          <div>
            <label className="label">Title</label>
            <input
              className="input"
              value={offer.title}
              maxLength={140}
              onChange={(e) => setOffer((o) => ({ ...o, title: e.target.value }))}
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              className="textarea"
              value={offer.description}
              maxLength={600}
              onChange={(e) => setOffer((o) => ({ ...o, description: e.target.value }))}
            />
          </div>
          <div>
            <label className="label">Image</label>
            <div className="flex items-center gap-3">
              {offer.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={offer.image} alt="" className="h-20 w-28 rounded border border-charcoal/15 object-cover" />
              ) : (
                <span className="flex h-20 w-28 items-center justify-center rounded border border-dashed border-charcoal/25 text-xs text-muted">
                  No image
                </span>
              )}
              <button type="button" className="btn btn-outline px-3! py-1.5! text-xs" onClick={() => offerImageInput.current?.click()}>
                <IconUpload size={14} /> Upload
              </button>
              <input
                ref={offerImageInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadOfferImage(file);
                  e.target.value = "";
                }}
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Button label</label>
              <input
                className="input"
                value={offer.button_label}
                maxLength={60}
                onChange={(e) => setOffer((o) => ({ ...o, button_label: e.target.value }))}
              />
            </div>
            <div>
              <label className="label">Link</label>
              <input
                className="input"
                value={offer.link}
                maxLength={400}
                onChange={(e) => setOffer((o) => ({ ...o, link: e.target.value }))}
                placeholder="/contact"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Starts</label>
              <input
                type="date"
                className="input"
                value={toDateInput(offer.starts_at)}
                onChange={(e) =>
                  setOffer((o) => ({
                    ...o,
                    starts_at: e.target.value
                      ? new Date(`${e.target.value}T00:00:00`).toISOString()
                      : null,
                  }))
                }
              />
            </div>
            <div>
              <label className="label">Ends</label>
              <input
                type="date"
                className="input"
                value={toDateInput(offer.ends_at)}
                onChange={(e) =>
                  setOffer((o) => ({
                    ...o,
                    ends_at: e.target.value
                      ? new Date(`${e.target.value}T23:59:59`).toISOString()
                      : null,
                  }))
                }
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#6B1E2E]"
              checked={offer.is_active}
              onChange={(e) => setOffer((o) => ({ ...o, is_active: e.target.checked }))}
            />
            Active
          </label>
          <button type="button" className="btn btn-primary px-4! py-2! text-sm" disabled={busy} onClick={saveOffer}>
            <IconCheck size={15} /> Save offer
          </button>
        </div>
      </section>
    </div>
  );
}
