import { z } from "zod";

export const cardSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(80),
  slug: z.string().trim().max(90).optional().default(""),
  description: z.string().trim().max(600).optional().default(""),
  specs: z
    .array(
      z.object({
        key: z.string().trim().min(1).max(60),
        value: z.string().trim().min(1).max(160),
      }),
    )
    .max(20)
    .optional()
    .default([]),
  images: z
    .array(
      z.object({
        id: z.string().min(1),
        url: z.string().min(1),
        medium: z.string().optional().default(""),
        thumb: z.string().optional().default(""),
        alt: z.string().optional().default(""),
        order: z.number().optional().default(0),
        width: z.number().optional(),
        height: z.number().optional(),
      }),
    )
    .max(6)
    .optional()
    .default([]),
  is_featured: z.boolean().optional().default(false),
  status: z.enum(["draft", "published"]).optional().default("draft"),
  type_ids: z.array(z.number().int().positive()).optional().default([]),
  tag_ids: z.array(z.number().int().positive()).optional().default([]),
});

export const promotionSchema = z.object({
  text: z.string().trim().min(1).max(140),
  link_type: z.enum(["none", "card", "filter", "contact", "external"]).optional().default("none"),
  link_target: z.string().trim().max(300).optional().default(""),
  starts_at: z.string().nullable().optional().nullish(),
  ends_at: z.string().nullable().optional().nullish(),
  is_active: z.boolean().optional().default(true),
  sort_order: z.number().optional(),
});

export const offerSchema = z.object({
  title: z.string().trim().max(140).optional().default(""),
  description: z.string().trim().max(600).optional().default(""),
  image: z.string().trim().max(400).optional().default(""),
  button_label: z.string().trim().max(60).optional().default("Enquire now"),
  link: z.string().trim().max(400).optional().default(""),
  starts_at: z.string().nullable().optional().nullish(),
  ends_at: z.string().nullable().optional().nullish(),
  is_active: z.boolean().optional().default(false),
});

export const settingsSchema = z.object({
  shop_name: z.string().trim().min(1).max(80),
  shop_tagline: z.string().trim().max(140).optional().default(""),
  logo: z.string().trim().max(400).optional().default(""),
  phone: z.string().trim().max(40).optional().default(""),
  whatsapp: z.string().trim().max(40).optional().default(""),
  email: z.string().trim().max(120).optional().default(""),
  address: z.string().trim().max(400).optional().default(""),
  hours: z.string().trim().max(160).optional().default(""),
  map_link: z.string().trim().max(400).optional().default(""),
  map_embed: z.string().trim().max(400).optional().default(""),
  wa_template: z.string().trim().max(400).optional().default(""),
  social: z
    .object({
      instagram: z.string().trim().max(300).optional().default(""),
      facebook: z.string().trim().max(300).optional().default(""),
      youtube: z.string().trim().max(300).optional().default(""),
    })
    .optional(),
  theme: z
    .object({
      bg: z.string().trim().max(20).optional(),
      primary: z.string().trim().max(20).optional(),
      accent: z.string().trim().max(20).optional(),
      text: z.string().trim().max(20).optional(),
      muted: z.string().trim().max(20).optional(),
    })
    .optional(),
  seo: z
    .object({
      title: z.string().trim().max(120).optional(),
      description: z.string().trim().max(300).optional(),
      share_image: z.string().trim().max(400).optional(),
    })
    .optional(),
  marquee: z
    .object({
      enabled: z.boolean().optional(),
      speed: z.enum(["slow", "normal", "fast"]).optional(),
    })
    .optional(),
});

export const enquirySchema = z.object({
  name: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(5).max(20),
  function_type: z.string().trim().max(80).optional().default(""),
  message: z.string().trim().max(600).optional().default(""),
  company: z.string().optional(),
});

export const reviewSchema = z.object({
  name: z.string().trim().min(2).max(80),
  location: z.string().trim().max(80).optional().default(""),
  rating: z.number().int().min(1).max(5),
  text: z.string().trim().min(4).max(1000),
  honeypot: z.string().optional(),
});
