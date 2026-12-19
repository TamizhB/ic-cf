"use client";

import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { useLang } from "./LangProvider";

export default function ReviewForm({ lang }: { lang: Lang }) {
  const t = useLang().t;
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    const form = new FormData();
    form.set("name", name);
    form.set("location", location);
    form.set("rating", String(rating));
    form.set("text", text);
    form.set("company", "");
    const res = await fetch("/api/reviews", { method: "POST", body: form });
    if (res.ok) {
      setStatus("sent");
      setText("");
      setRating(5);
      setLocation("");
    } else {
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div className="rounded-2xl border border-gold/40 bg-white/85 p-6 text-center">
        <p className="font-display text-xl font-semibold text-maroon">{t("reviews.thanks")}</p>
        <p className="mt-2 text-sm text-muted">{t("reviews.thanksHint")}</p>
      </div>
    );
  }

  return (
    <form className="rounded-2xl border border-gold/40 bg-white/85 p-6" onSubmit={submit}>
      <h3 className="font-display text-xl font-semibold text-maroon">{t("reviews.write")}</h3>
      <p className="mt-1 text-sm text-muted">{t("reviews.writeHint")}</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="review-name">{t("contact.name")}</label>
          <input id="review-name" className="input" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="review-location">{t("contact.functionType").replace("Function type", "Location")}</label>
          <input id="review-location" className="input" value={location} onChange={(e) => setLocation(e.target.value)} />
        </div>
      </div>

      <div className="mt-3">
        <p className="label">{t("reviews.rating")}</p>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              aria-label={`${i} star`}
              className="text-2xl"
              onClick={() => setRating(i)}
            >
              <span className={i <= rating ? "text-gold" : "text-charcoal/25"}>★</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3">
        <label className="label" htmlFor="review-text">{t("contact.message")}</label>
        <textarea
          id="review-text"
          className="textarea"
          required
          minLength={4}
          maxLength={1000}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>

      <button type="submit" className="btn btn-primary mt-4" disabled={status === "sending"}>
        {status === "sending" ? t("contact.sending") : t("reviews.submit")}
      </button>
    </form>
  );
}
