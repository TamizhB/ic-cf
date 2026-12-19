"use client";

import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { IconCheck, IconCopy, IconMail, IconPlus, IconWhatsApp } from "./icons";

interface Issue {
  start: number;
  end: number;
  original: string;
  suggested: string;
  reason: string;
}

const MISSPELLINGS: Record<string, string> = {
  teh: "the",
  adn: "and",
  wiht: "with",
  frm: "from",
  yuo: "you",
  tht: "that",
  recieve: "receive",
  accomodate: "accommodate",
  definately: "definitely",
  exsistence: "existence",
  occured: "occurred",
  sucess: "success",
  seperate: "separate",
  emphasise: "emphasize",
  recognise: "recognize",
};

function findIssues(text: string): Issue[] {
  const issues: Issue[] = [];
  if (!text.trim()) return issues;

  // 1. Repeated adjacent words (the the, a a)
  {
    const re = /\b([A-Za-z0-9'’-]+)(\s+)\1\b/gi;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      issues.push({
        start: m.index,
        end: m.index + m[0].length,
        original: m[0],
        suggested: m[1],
        reason: "Duplicate word",
      });
    }
  }

  // 2. Common misspellings
  {
    const regex = /\b[a-zA-Z']+\b/g;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      const clean = m[0].toLowerCase().replace(/[^a-z]/g, "");
      const suggest = MISSPELLINGS[clean];
      if (suggest && clean !== suggest) {
        const replacement = m[0][0] === m[0][0].toUpperCase()
          ? suggest.charAt(0).toUpperCase() + suggest.slice(1)
          : suggest;
        issues.push({
          start: m.index,
          end: m.index + m[0].length,
          original: m[0],
          suggested: replacement,
          reason: "Common misspelling",
        });
      }
    }
  }

  // 3. Repeated letters (3+ in a row), e.g. Heeello -> Hello
  {
    const re = /\b\S*?([A-Za-z])\1{2,}\S*?\b/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      const suggested = m[0].replace(/([A-Za-z])\1{2,}/g, "$1");
      if (suggested !== m[0]) {
        issues.push({
          start: m.index,
          end: m.index + m[0].length,
          original: m[0],
          suggested,
          reason: "Repeated letters",
        });
      }
    }
  }

  // 4. Double spaces
  {
    const ds = / {2,}/g;
    let m: RegExpExecArray | null;
    while ((m = ds.exec(text)) !== null) {
      issues.push({
        start: m.index,
        end: m.index + m[0].length,
        original: m[0],
        suggested: " ",
        reason: "Extra space",
      });
    }
  }

  // 5. Repeated sentences
  {
    const sentences = text.split(/(?<=[.!?])\s+/);
    const seen = new Set<string>();
    for (const s of sentences) {
      const trimmed = s.trim();
      const key = trimmed.toLowerCase();
      if (!key) continue;
      if (seen.has(key)) {
        const idx = text.indexOf(trimmed);
        if (idx >= 0) {
          issues.push({
            start: idx,
            end: idx + trimmed.length,
            original: trimmed,
            suggested: "",
            reason: "Repeated sentence",
          });
        }
      } else {
        seen.add(key);
      }
    }
  }

  // Dedupe overlapping issues (keep earlier/first)
  const sorted = issues.sort((a, b) => a.start - b.start || a.end - b.end);
  const out: Issue[] = [];
  for (const issue of sorted) {
    if (out.some((o) => !(issue.end <= o.start || issue.start >= o.end))) continue;
    out.push(issue);
  }
  return out;
}

export default function Proofread({ settings }: { settings?: { email?: string; whatsapp?: string } }) {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<"ai" | "manual">("ai");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [copied, setCopied] = useState(false);
  const lang = "en" as Lang;
  const tt = t(lang, "proofread.title");

  const email = settings?.email ?? "yazhinicards@gmail.com";
  const wa = settings?.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/[^\d]/g, "")}` : null;

  const runAI = () => setIssues(findIssues(text));

  const apply = (issue: Issue, correction: string) => {
    const updated = text.slice(0, issue.start) + correction + text.slice(issue.end);
    setText(updated);
    setIssues(findIssues(updated));
  };

  const download = () => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "proofread-text.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="py-10 sm:py-14" aria-label="Free proofreading">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="section-title">{t(lang, "proofread.heading")}</h1>
          <p className="lead mx-auto mt-2 max-w-xl">{t(lang, "proofread.subtitle")}</p>
        </div>

        {/* mode selector */}
        <div className="mt-6 flex justify-center gap-2">
          <button
            type="button"
            className={`btn ${mode === "ai" ? "btn-primary" : "btn-outline"} px-4! py-2! text-xs sm:px-6 sm:text-sm`}
            onClick={() => setMode("ai")}
          >
            {t(lang, "proofread.ai")}
          </button>
          <button
            type="button"
            className={`btn ${mode === "manual" ? "btn-primary" : "btn-outline"} px-4! py-2! text-xs sm:px-6 sm:text-sm`}
            onClick={() => setMode("manual")}
          >
            {t(lang, "proofread.manual")}
          </button>
        </div>

        {/* text input */}
        <div className="mt-6">
          <textarea
            className="textarea min-h-[220px]"
            placeholder={t(lang, "proofread.placeholder")}
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label={t(lang, "proofread.title")}
          />
        </div>

        {/* AI-assisted: corrections list with apply */}
        {mode === "ai" && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted">
                {t(lang, "proofread.noIssues") === t(lang, "proofread.noIssues") ? "" : ""}
                {issues.length === 0 && text.trim() ? "" : ""}
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={runAI}
                disabled={!text.trim()}
              >
                {t(lang, "proofread.check")}
              </button>
            </div>

            {issues.length === 0 && text.trim() === "" && (
              <p className="text-sm text-muted">{t(lang, "proofread.typeText")}</p>
            )}
            {issues.length === 0 && text.trim() !== "" && (
              <p className="text-sm text-muted">{t(lang, "proofread.noIssues")}</p>
            )}

            {issues.length > 0 && (
              <ol className="space-y-3 rounded-xl border border-gold/35 bg-white/60 p-4">
                {issues.map((issue, i) => (
                  <li key={i} className="flex flex-wrap items-center gap-3 text-sm">
                    <span className="flex-none rounded-md bg-gold/15 px-2.5 py-1 font-mono text-[0.75rem] font-semibold text-maroon">
                      #{i + 1}
                    </span>
                    <span>
                      <span className="line-through text-muted">
                        {issue.original || "(extra space)"}
                      </span>{" "}
                      → <span className="font-semibold text-maroon">{issue.suggested || "(remove)"}</span>
                    </span>
                    <span className="text-xs text-muted">{issue.reason}</span>
                    <button
                      type="button"
                      className="btn btn-outline px-3 py-1 text-xs"
                      onClick={() => apply(issue, issue.suggested)}
                    >
                      {t(lang, "proofread.apply")}
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}

        {/* manual review: download + email + whatsapp */}
        {mode === "manual" && (
          <div className="mt-6 space-y-4">
            {text.trim() === "" ? (
              <p className="text-sm text-muted">{t(lang, "proofread.typeText")}</p>
            ) : (
              <>
                <div
                  className="rounded-xl border border-gold/35 bg-white/60 p-3 sm:p-4"
                  style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
                >
                  {text}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn btn-primary" onClick={download}>
                    <IconPlus size={16} /> {t(lang, "proofread.download")}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      navigator.clipboard?.writeText(text);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    }}
                  >
                    {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}{" "}
                    {t(lang, "proofread.copy")}
                  </button>
                  {wa && (
                    <a
                      href={`${wa}?text=${encodeURIComponent(
                        `${t(lang, "proofread.whatsappMsg")}\n\n${text}`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline"
                    >
                      <IconWhatsApp size={16} /> {t(lang, "proofread.whatsapp")}
                    </a>
                  )}
                  <a
                    href={`mailto:${email}?subject=${encodeURIComponent(
                      t(lang, "proofread.mailSubject"),
                    )}&body=${encodeURIComponent(
                      `${t(lang, "proofread.mailNote")}\n\n${text}`,
                    )}`}
                    className="btn btn-outline"
                  >
                    <IconMail size={16} /> {t(lang, "proofread.mail")}
                  </a>
                </div>
                <p className="text-xs text-muted">{t(lang, "proofread.mailNoteFile")}</p>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
