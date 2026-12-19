import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { MODE_COOKIE } from "@/lib/constants";
import { getLang } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
import { modeFromCookie } from "@/lib/utils";
import BackToTop from "@/components/BackToTop";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PremiumEffects from "@/components/PremiumEffects";
import ScrollProgress from "@/components/ScrollProgress";
import Petals from "@/components/Petals";

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const settings = await getSettings();
  const store = await cookies();
  const mode = modeFromCookie(store.get(MODE_COOKIE)?.value);
  const lang = await getLang();

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollProgress />
      <PremiumEffects mode={mode} />
      <Petals count={24} groupClass="petals-fixed" show={true} />
      <Header settings={settings} mode={mode} lang={lang} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} lang={lang} />
      <BackToTop />
    </div>
  );
}
