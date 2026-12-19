import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import { cookies } from "next/headers";
import type { CSSProperties, ReactNode } from "react";
import "./globals.css";

export const dynamic = "force-dynamic";
import { MARQUEE_SPEEDS, MODE_COOKIE, LITE_THEME } from "@/lib/constants";
import { getLang } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
import { modeFromCookie } from "@/lib/utils";
import { LangProvider } from "@/components/LangProvider";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const base = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || undefined;
  return {
    metadataBase: base ? new URL(base) : undefined,
    title: {
      default: settings.seo.title,
      template: `%s · ${settings.shop_name}`,
    },
    description: settings.seo.description,
    openGraph: {
      title: settings.seo.title,
      description: settings.seo.description,
      type: "website",
      ...(settings.seo.share_image ? { images: [settings.seo.share_image] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seo.title,
      description: settings.seo.description,
    },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const settings = await getSettings();
  const store = await cookies();
  const mode = modeFromCookie(store.get(MODE_COOKIE)?.value);
  const lang = await getLang();
  const theme = mode === "lite" ? LITE_THEME : settings.theme;

  const vars = {
    "--c-bg": theme.bg,
    "--c-primary": theme.primary,
    "--c-accent": theme.accent,
    "--c-text": theme.text,
    "--c-muted": theme.muted,
    "--marquee-duration": `${MARQUEE_SPEEDS[settings.marquee.speed]}s`,
  } as CSSProperties;

  return (
    <html
      lang={lang}
      data-mode={mode}
      suppressHydrationWarning
      className={`${playfair.variable} ${dmSans.variable}`}
      style={vars}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js');",
          }}
        />
      </head>
      <body>
        <LangProvider lang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
