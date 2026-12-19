import type { MarqueeSpeed, ShopSettings } from "./types";

export const MODE_COOKIE = "site_mode";
export const ADMIN_COOKIE = "admin_session";
export const MAX_LOGIN_FAILS = 5;
export const LOCKOUT_MINUTES = 15;
export const SESSION_HOURS = 12;
export const CARDS_PER_PAGE = 24;
export const MAX_IMAGE_BYTES = 1_800_000; // ~1.8 MB (D1 row/BLOB limit is 2 MB)
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const NEW_ARRIVAL_DAYS = 14;

export const DEFAULT_TYPES: { name: string; slug: string }[] = [
  { name: "Wedding", slug: "wedding" },
  { name: "Engagement", slug: "engagement" },
  { name: "Birthday", slug: "birthday" },
  { name: "Baby Shower", slug: "baby-shower" },
  { name: "Housewarming", slug: "housewarming" },
  { name: "Corporate", slug: "corporate" },
  { name: "Anniversary", slug: "anniversary" },
  { name: "Earring", slug: "earring" },
  { name: "Thamboolam", slug: "thamboolam" },
  { name: "Printing", slug: "printing" },
  { name: "Web Invitation", slug: "web-invitation" },
  { name: "Video Invitation", slug: "video-invitation" },
  { name: "Digital Invitation", slug: "digital-invitation" },
  { name: "Religious / Festival", slug: "religious-festival" },
  { name: "Other", slug: "other" },
];

export const DEFAULT_TAGS: { name: string; slug: string; is_system?: boolean }[] = [
  { name: "Trending", slug: "trending", is_system: true },
  { name: "New Arrival", slug: "new-arrival", is_system: true },
  { name: "Modern", slug: "modern" },
  { name: "Classic", slug: "classic" },
  { name: "Royal", slug: "royal" },
  { name: "Minimalist", slug: "minimalist" },
  { name: "Floral", slug: "floral" },
  { name: "Traditional", slug: "traditional" },
  { name: "Premium", slug: "premium" },
];

export const LITE_THEME = {
  bg: "#FBF8F1",
  primary: "#521426",
  accent: "#B08A4A",
  text: "#241F1C",
  muted: "#7B7066",
};

export const DEFAULT_SETTINGS: ShopSettings = {
  shop_name: "Anbu Offset & Yazhini Cards",
  shop_tagline: "The Ultimate Destination for Wedding Invitations & Offset Printing",
  logo: "",
  phone: "99423 62803",
  whatsapp: "919942362803",
  email: "yazhinicards@gmail.com",
  address:
    "Opposite to Clock Tower / Kasikara Street, Cheyyar - 604 407, Tiruvannamalai District, Tamil Nadu, India",
  hours: "Monday – Saturday · 9:00 AM – 9:00 PM (Lunch 1:00 – 2:00 PM); Sunday closed",
  map_link:
    "https://www.google.com/maps/search/?api=1&query=Clock+Tower+Kasikara+Street+Cheyyar+Tiruvannamalai",
  map_embed:
    "https://www.google.com/maps?q=Clock+Tower+Kasikara+Street+Cheyyar+Tiruvannamalai&output=embed",
  wa_template:
    "Hello {shop_name}! I'm interested in the “{card_title}” invitation. {card_url}",
  social: {
    instagram: "https://www.instagram.com/yazhini_cards/",
    facebook: "",
    youtube: "",
  },
  theme: {
    bg: "#F7F4EA",
    primary: "#1C5754",
    accent: "#B08A4A",
    text: "#1E2B29",
    muted: "#6E7A75",
  },
  seo: {
    title: "Yazhini Cards — Wedding Invitations & Offset Printing, Cheyyar",
    description:
      "Yazhini Cards (Anbu Offset) — premium wedding invitations, box cards, reception, engagement, housewarming and birthday cards, plus offset printing in Cheyyar, Tiruvannamalai. 35 years of trusted service.",
    share_image: "",
  },
  marquee: { enabled: true, speed: "normal" },
};

export const MARQUEE_SPEEDS: Record<MarqueeSpeed, number> = {
  slow: 42,
  normal: 28,
  fast: 16,
};
