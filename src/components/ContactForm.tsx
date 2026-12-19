"use client";

import { useState, type FormEvent } from "react";
import { t, type Lang } from "@/lib/i18n";
import type { FunctionType } from "@/lib/types";
import { IconCheck } from "./icons";

export default function ContactForm({ types, lang = "en" }: { types: FunctionType[]; lang?: Lang }) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    const form = e.currentTarget;
    const data = new FormData(form);
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setStatus("error");
        setError(json.error || "Could not send your enquiry. Please try again.");
        return;
      }
      setStatus("done");
      form.reset();
    } catch {
      setStatus("error");
      setError("Network error. Please try again or reach us on WhatsApp.");
    }
  }

  if (status === "done") {
    return (
      <div className="mt-6 rounded border border-gold/60 bg-gold/10 p-4 text-sm text-maroon">
        <IconCheck size={16} className="mr-1.5 inline" />
        {t(lang, "contact.thanks")}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-5 space-y-4">
      <div>
        <label className="label" htmlFor="name">
          {t(lang, "contact.name")}
        </label>
        <input id="name" name="name" required maxLength={80} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="phone">
          {t(lang, "contact.phoneField")}
        </label>
        <input id="phone" name="phone" required maxLength={20} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="function_type">
          {t(lang, "contact.functionType")}
        </label>
        <select id="function_type" name="function_type" className="select" defaultValue="">
          <option value="">{t(lang, "contact.selectOptional")}</option>
          {types.map((type) => (
            <option key={type.id} value={type.name}>
              {type.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="message">
          {t(lang, "contact.message")}
        </label>
        <textarea id="message" name="message" maxLength={600} className="textarea" />
      </div>

      {/* Honeypot: invisible to people, attractive to bots */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      {status === "error" && <p className="text-sm text-red-700">{error}</p>}

      <button type="submit" className="btn btn-primary w-full" disabled={status === "sending"}>
        {status === "sending" ? t(lang, "contact.sending") : t(lang, "contact.send")}
      </button>
    </form>
  );
}
