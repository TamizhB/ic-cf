import { NextResponse } from "next/server";
import { getSettings } from "@/lib/settings";

export async function GET() {
  const settings = await getSettings();
  return NextResponse.json({
    shop_name: settings.shop_name,
    shop_tagline: settings.shop_tagline,
    logo: settings.logo,
    phone: settings.phone,
    whatsapp: settings.whatsapp,
    email: settings.email,
    address: settings.address,
    hours: settings.hours,
    map_link: settings.map_link,
    map_embed: settings.map_embed,
    wa_template: settings.wa_template,
    social: settings.social,
    theme: settings.theme,
    seo: settings.seo,
    marquee: settings.marquee,
  });
}
