import Link from "next/link";
import type { Metadata } from "next";
import Proofread from "@/components/Proofread";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Free Proofreading",
  description:
    "Free text proofreading — find spelling mistakes, duplicates and grammar issues in your text.",
};

export default async function ProofreadPage() {
  const { getLang } = await import("@/lib/lang");
  const lang = await getLang();
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm font-semibold text-maroon hover:underline"
        >
          ← {t(lang, "proofread.back")}
        </Link>
      </div>
      <Proofread />
    </main>
  );
}
