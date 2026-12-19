"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { MarqueeSpeed, ShopSettings } from "@/lib/types";
import { IconCheck, IconUpload } from "../icons";

const headers = { "Content-Type": "application/json" };

export default function SettingsClient({ settings }: { settings: ShopSettings }) {
  const router = useRouter();
  const [form, setForm] = useState<ShopSettings>(settings);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const logoInput = useRef<HTMLInputElement>(null);
  const shareInput = useRef<HTMLInputElement>(null);

  function upd<K extends keyof ShopSettings>(key: K, value: ShopSettings[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function upload(file: File, key: "logo" | "seo") {
    setError("");
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !json.url) throw new Error(json.error || "Upload failed");
      if (key === "logo") upd("logo", json.url);
      else setForm((prev) => ({ ...prev, seo: { ...prev.seo, share_image: json.url as string } }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    }
  }

  async function save() {
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers,
        body: JSON.stringify(form),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Could not save settings");
      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings");
    } finally {
      setBusy(false);
    }
  }

  const inputCls = "input";
  const labelCls = "label";

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded border border-red-300 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>
      )}

      <section className="rounded-md border border-gold/40 bg-white/70 p-5">
        <h2 className="font-display text-lg font-semibold text-maroon">Shop</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Shop name</label>
            <input className={inputCls} value={form.shop_name} maxLength={80} onChange={(e) => upd("shop_name", e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Tagline</label>
            <input className={inputCls} value={form.shop_tagline} maxLength={140} onChange={(e) => upd("shop_tagline", e.target.value)} />
          </div>
        </div>
        <div className="mt-4">
          <label className={labelCls}>Logo</label>
          <div className="flex items-center gap-3">
            {form.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.logo} alt="" className="h-14 w-14 rounded-full border border-charcoal/15 object-cover" />
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-charcoal/25 text-xs text-muted">
                None
              </span>
            )}
            <button type="button" className="btn btn-outline px-3! py-1.5! text-xs" onClick={() => logoInput.current?.click()}>
              <IconUpload size={14} /> Upload logo
            </button>
            <input ref={logoInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f, "logo"); e.target.value = ""; }} />
          </div>
        </div>
      </section>

      <section className="rounded-md border border-gold/40 bg-white/70 p-5">
        <h2 className="font-display text-lg font-semibold text-maroon">Contact & Visit</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Phone</label>
            <input className={inputCls} value={form.phone} maxLength={40} onChange={(e) => upd("phone", e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>WhatsApp number</label>
            <input className={inputCls} value={form.whatsapp} maxLength={40} onChange={(e) => upd("whatsapp", e.target.value)} placeholder="919876543210" />
          </div>
          <div>
            <label className={labelCls}>Email</label>
            <input className={inputCls} value={form.email} maxLength={120} onChange={(e) => upd("email", e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Opening hours</label>
            <input className={inputCls} value={form.hours} maxLength={160} onChange={(e) => upd("hours", e.target.value)} />
          </div>
        </div>
        <div className="mt-4">
          <label className={labelCls}>Address</label>
          <textarea className="textarea min-h-[70px]!" value={form.address} maxLength={400} onChange={(e) => upd("address", e.target.value)} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Google Maps link</label>
            <input className={inputCls} value={form.map_link} maxLength={400} onChange={(e) => upd("map_link", e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Map embed URL</label>
            <input className={inputCls} value={form.map_embed} maxLength={400} onChange={(e) => upd("map_embed", e.target.value)} />
          </div>
        </div>
        <div className="mt-4">
          <label className={labelCls}>WhatsApp message template</label>
          <textarea className="textarea min-h-[70px]!" value={form.wa_template} maxLength={400} onChange={(e) => upd("wa_template", e.target.value)} />
          <p className="mt-1 text-xs text-muted">Placeholders: {"{card_title}"}, {"{card_url}"}, {"{shop_name}"}</p>
        </div>
      </section>

      <section className="rounded-md border border-gold/40 bg-white/70 p-5">
        <h2 className="font-display text-lg font-semibold text-maroon">Social links</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Instagram</label>
            <input className={inputCls} value={form.social.instagram} maxLength={300} onChange={(e) => setForm((p) => ({ ...p, social: { ...p.social, instagram: e.target.value } }))} />
          </div>
          <div>
            <label className={labelCls}>Facebook</label>
            <input className={inputCls} value={form.social.facebook} maxLength={300} onChange={(e) => setForm((p) => ({ ...p, social: { ...p.social, facebook: e.target.value } }))} />
          </div>
          <div>
            <label className={labelCls}>YouTube</label>
            <input className={inputCls} value={form.social.youtube} maxLength={300} onChange={(e) => setForm((p) => ({ ...p, social: { ...p.social, youtube: e.target.value } }))} />
          </div>
        </div>
      </section>

      <section className="rounded-md border border-gold/40 bg-white/70 p-5">
        <h2 className="font-display text-lg font-semibold text-maroon">Theme colours</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-5">
          {(
            [
              ["bg", "Background"],
              ["primary", "Primary"],
              ["accent", "Accent"],
              ["text", "Text"],
              ["muted", "Muted"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className={labelCls}>{label}</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.theme[key]}
                  onChange={(e) => setForm((p) => ({ ...p, theme: { ...p.theme, [key]: e.target.value } }))}
                  className="h-9 w-9 cursor-pointer rounded border border-charcoal/20"
                />
                <input
                  className={inputCls}
                  value={form.theme[key]}
                  maxLength={20}
                  onChange={(e) => setForm((p) => ({ ...p, theme: { ...p.theme, [key]: e.target.value } }))}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-md border border-gold/40 bg-white/70 p-5">
        <h2 className="font-display text-lg font-semibold text-maroon">SEO</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Site title</label>
            <input className={inputCls} value={form.seo.title} maxLength={120} onChange={(e) => setForm((p) => ({ ...p, seo: { ...p.seo, title: e.target.value } }))} />
          </div>
          <div>
            <label className={labelCls}>Share image</label>
            <div className="flex items-center gap-2">
              <input className={inputCls} value={form.seo.share_image} maxLength={400} onChange={(e) => setForm((p) => ({ ...p, seo: { ...p.seo, share_image: e.target.value } }))} />
              <button type="button" className="btn btn-outline px-3!" onClick={() => shareInput.current?.click()} aria-label="Upload share image">
                <IconUpload size={15} />
              </button>
            </div>
            <input ref={shareInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f, "seo"); e.target.value = ""; }} />
          </div>
        </div>
        <div className="mt-4">
          <label className={labelCls}>Meta description</label>
          <textarea className="textarea min-h-[70px]!" value={form.seo.description} maxLength={300} onChange={(e) => setForm((p) => ({ ...p, seo: { ...p.seo, description: e.target.value } }))} />
        </div>
      </section>

      <section className="rounded-md border border-gold/40 bg-white/70 p-5">
        <h2 className="font-display text-lg font-semibold text-maroon">Marquee</h2>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-[#6B1E2E]" checked={form.marquee.enabled} onChange={(e) => setForm((p) => ({ ...p, marquee: { ...p.marquee, enabled: e.target.checked } }))} />
            Enabled
          </label>
          <label className="flex items-center gap-2 text-sm">
            Speed
            <select className="select w-auto! py-1.5!" value={form.marquee.speed} onChange={(e) => setForm((p) => ({ ...p, marquee: { ...p.marquee, speed: e.target.value as MarqueeSpeed } }))}>
              <option value="slow">Slow</option>
              <option value="normal">Normal</option>
              <option value="fast">Fast</option>
            </select>
          </label>
        </div>
      </section>

      <div className="flex items-center gap-3">
        <button type="button" className="btn btn-primary" disabled={busy} onClick={save}>
          <IconCheck size={16} /> {busy ? "Saving…" : "Save settings"}
        </button>
        {saved && <span className="text-sm font-semibold text-green-700">Saved</span>}
      </div>
    </div>
  );
}
