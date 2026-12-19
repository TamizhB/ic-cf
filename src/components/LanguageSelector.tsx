"use client";

import { LANG_COOKIE, LANGUAGES, type Lang } from "@/lib/i18n";

export default function LanguageSelector({ lang }: { lang: Lang }) {
  function onChange(value: string) {
    document.cookie = `${LANG_COOKIE}=${value}; path=/; max-age=31536000; samesite=lax`;
    window.location.reload();
  }

  return (
    <select
      className="select !w-auto !py-1.5 text-xs"
      value={lang}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Language"
    >
      {LANGUAGES.map((l) => (
        <option key={l.code} value={l.code}>
          {l.native}
        </option>
      ))}
    </select>
  );
}
