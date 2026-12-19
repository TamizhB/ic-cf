export type CardStatus = "draft" | "published";
export type LinkType = "none" | "card" | "filter" | "contact" | "external";
export type MarqueeSpeed = "slow" | "normal" | "fast";
export type SiteMode = "lite" | "premium";

export interface CardImage {
  id: string;
  url: string;
  medium: string;
  thumb: string;
  alt: string;
  order: number;
  width?: number;
  height?: number;
}

export interface CardSpec {
  key: string;
  value: string;
}

export interface FunctionType {
  id: number;
  name: string;
  slug: string;
  sort_order: number;
  is_visible: boolean;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
  sort_order: number;
  is_visible: boolean;
  is_system: boolean;
}

export interface Card {
  id: number;
  slug: string;
  title: string;
  description: string;
  specs: CardSpec[];
  images: CardImage[];
  cover_image: string;
  is_featured: boolean;
  status: CardStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  types: FunctionType[];
  tags: Tag[];
}

export interface Promotion {
  id: number;
  text: string;
  link_type: LinkType;
  link_target: string;
  starts_at: string | null;
  ends_at: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface FeaturedOffer {
  id: number;
  title: string;
  description: string;
  image: string;
  button_label: string;
  link: string;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
}

export interface SocialLinks {
  instagram: string;
  facebook: string;
  youtube: string;
}

export interface ThemeColors {
  bg: string;
  primary: string;
  accent: string;
  text: string;
  muted: string;
}

export interface SeoSettings {
  title: string;
  description: string;
  share_image: string;
}

export interface ShopSettings {
  shop_name: string;
  shop_tagline: string;
  logo: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  map_link: string;
  map_embed: string;
  wa_template: string;
  social: SocialLinks;
  theme: ThemeColors;
  seo: SeoSettings;
  marquee: { enabled: boolean; speed: MarqueeSpeed };
}

export interface Enquiry {
  id: number;
  name: string;
  phone: string;
  function_type: string;
  message: string;
  created_at: string;
}

export interface Review {
  id: number;
  name: string;
  location: string;
  rating: number;
  text: string;
  status: "pending" | "approved" | "rejected";
  is_featured: boolean;
  sort_order: number;
  created_at: string;
}

export interface CardPayload {
  title: string;
  slug: string;
  description: string;
  specs: CardSpec[];
  images: CardImage[];
  is_featured: boolean;
  status: CardStatus;
  type_ids: number[];
  tag_ids: number[];
}
