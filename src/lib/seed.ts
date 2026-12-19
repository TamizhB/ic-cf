import bcrypt from "bcryptjs";
import type { Db } from "./db";
import {
  DEFAULT_SETTINGS,
  DEFAULT_TAGS,
  DEFAULT_TYPES,
} from "./constants";
import type { CardImage } from "./types";

const SEED_ASSETS_DIR = path.join(process.cwd(), "seed-assets", "yazhini");

async function count(db: Db, table: string): Promise<number> {
  const row = await db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get() as { c: number };
  return Number(row.c);
}

async function insertSettings(db: Db) {
  const existing = await db.prepare("SELECT value FROM settings WHERE key = ?").get("shop") as
    | { value: string }
    | undefined;
  if (!existing) {
    await db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run(
      "shop",
      JSON.stringify(DEFAULT_SETTINGS),
    );
  }
  const pass = await db.prepare("SELECT value FROM settings WHERE key = ?").get("admin_pass_hash") as
    | { value: string }
    | undefined;
  if (!pass) {
    const passphrase = process.env.ADMIN_PASSPHRASE || "admin123";
    await db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run(
      "admin_pass_hash",
      bcrypt.hashSync(passphrase, 10),
    );
  }
}

async function insertTaxonomy(db: Db) {
  if (await count(db, "function_types") === 0) {
    const stmt = await db.prepare(
      "INSERT INTO function_types (name, slug, sort_order, is_visible) VALUES (?, ?, ?, 1)",
    );
    DEFAULT_TYPES.forEach((t, i) => stmt.run(t.name, t.slug, i));
  }
  if (await count(db, "tags") === 0) {
    const stmt = db.prepare(
      "INSERT INTO tags (name, slug, sort_order, is_visible, is_system) VALUES (?, ?, ?, 1, ?)",
    );
    DEFAULT_TAGS.forEach((t, i) => stmt.run(t.name, t.slug, i, t.is_system ? 1 : 0));
  }
}

async function insertPromotions(db: Db) {
  if (await count(db, "promotions") > 0) return;
  const stmt = db.prepare(
    "INSERT INTO promotions (text, link_type, link_target, starts_at, ends_at, sort_order, is_active) VALUES (?, ?, ?, NULL, NULL, ?, 1)",
  );
  stmt.run("Festive season: special offers on wedding card orders", "contact", "/contact", 0);
  stmt.run("New designs: Classic box wedding cards now available", "filter", "type=wedding", 1);
  stmt.run("Visit our shop for personalised consultations", "contact", "/contact", 2);
}

async function insertOffer(db: Db) {
  const row = db.prepare("SELECT id FROM featured_offer LIMIT 1").get();
  if (row) return;
  await db.prepare(
    "INSERT INTO featured_offer (title, description, image, button_label, link, starts_at, ends_at, is_active) VALUES (?, ?, ?, ?, ?, NULL, NULL, 1)",
  ).run(
    "Your Special Day Deserves a Beautiful Invitation ❤️",
    "A little extra joy from us! Place your order for 100 invitations or more this month and receive a beautifully designed matching invitation box absolutely FREE!\n\nLet your celebrations begin with elegance. ✨\n\n📍 Visit us today and choose the perfect invitation for your big day!",
    "/images/offer-wedding.png",
    "",
    "",
  );
}

interface YazhiniCard {
  file: string;
  title: string;
  subtitle: string;
  types: string[];
  tags: string[];
  description: string;
  specs: { key: string; value: string }[];
  featured?: boolean;
}

const YAZHINI_CARDS: YazhiniCard[] = [
  {
    file: "img_01",
    title: "Royal Navy Wedding Invitation",
    subtitle: "Navy · Gold · Velvet Ribbon",
    types: ["wedding", "engagement"],
    tags: ["royal", "premium", "trending"],
    description:
      "A striking navy invitation with antique gold motifs, a graceful arch illustration and a satin ribbon — made for memorable wedding celebrations.",
    specs: [
      { key: "Style", value: "Folded invitation" },
      { key: "Palette", value: "Navy & antique gold" },
      { key: "Finish", value: "Matte print + ribbons" },
    ],
    featured: true,
  },
  {
    file: "img_02",
    title: "Floral Baby Shower Invite",
    subtitle: "Blush · Rose · Floral",
    types: ["baby-shower"],
    tags: ["floral", "new-arrival", "trending"],
    description:
      "A soft floral baby shower invitation with delicate pink blooms and warm festive detailing.",
    specs: [
      { key: "Style", value: "Open invitation" },
      { key: "Palette", value: "Blush & rose" },
      { key: "Finish", value: "Digital print" },
    ],
    featured: true,
  },
  {
    file: "img_03",
    title: "Baby Shower Ceremony Card",
    subtitle: "Ivory · Green · Gold",
    types: ["baby-shower"],
    tags: ["floral", "modern"],
    description:
      "An elegant floral-framed baby shower card with a keepsake photograph and traditional detailing.",
    specs: [
      { key: "Style", value: "Portrait invitation" },
      { key: "Palette", value: "Ivory & botanical green" },
      { key: "Finish", value: "Digital print" },
    ],
  },
  {
    file: "img_04",
    title: "Housewarming Invitation",
    subtitle: "Sage · Ivory · Green",
    types: ["housewarming"],
    tags: ["traditional", "classic"],
    description:
      "A calm, traditional Puthumane Pugu Vizha invitation with a home motif and sage green border.",
    specs: [
      { key: "Style", value: "Flat invitation" },
      { key: "Palette", value: "Sage & ivory" },
      { key: "Finish", value: "Digital print" },
    ],
  },
  {
    file: "img_05",
    title: "Little Krishna Birthday Card",
    subtitle: "Maroon · Gold · Festive",
    types: ["birthday"],
    tags: ["traditional", "trending"],
    description:
      "A joyful birthday card featuring little Krishna, rich red-and-gold artwork and ribbon detailing.",
    specs: [
      { key: "Style", value: "Gift-tag invitation" },
      { key: "Palette", value: "Maroon & gold" },
      { key: "Finish", value: "Digital print + ribbon" },
    ],
    featured: true,
  },
  {
    file: "img_06",
    title: "Happy Birthday Celebration Card",
    subtitle: "Plum · Pink · Playful",
    types: ["birthday"],
    tags: ["modern", "new-arrival"],
    description:
      "A playful birthday invitation with bright panels, ribbons and a photo keepsake for the little one.",
    specs: [
      { key: "Style", value: "Tag invitation" },
      { key: "Palette", value: "Plum & pink" },
      { key: "Finish", value: "Digital print + ribbon" },
    ],
  },
  {
    file: "img_07",
    title: "Temple Wedding Invitation",
    subtitle: "Ivory · Gold · Temple",
    types: ["wedding", "religious-festival"],
    tags: ["traditional", "classic"],
    description:
      "A serene temple-themed wedding invitation with a gopuram illustration, floral arches and gold accents.",
    specs: [
      { key: "Style", value: "Folded invitation" },
      { key: "Palette", value: "Ivory & gold" },
      { key: "Finish", value: "Digital print" },
    ],
    featured: true,
  },
  {
    file: "img_08",
    title: "Classic Gold Wedding Card",
    subtitle: "Gold · Ivory · Traditional",
    types: ["wedding"],
    tags: ["classic", "premium"],
    description:
      "A timeless gold-and-ivory wedding invitation with traditional couple artwork and fine ornamental detailing.",
    specs: [
      { key: "Style", value: "Folded invitation" },
      { key: "Palette", value: "Gold & ivory" },
      { key: "Finish", value: "Matte print" },
    ],
  },

  {
    file: "img_08",
    title: "Corporate Card",
    description: "A stylish corporate card for business communications and invitations, in gold and ivory.",
    subtitle: "Gold · Ivory · Premium",
    types: ["corporate"],
    tags: ["premium"],
    specs: [
      { key: "Size", value: '6" x 8"' },
      { key: "Paper", value: "300 gsm" },
    ],
  },
  {
    file: "img_02",
    title: "Anniversary Card",
    description: "A vibrant anniversary invitation with floral and gold detailing, perfect for celebrations.",
    subtitle: "Floral · Gold · Red",
    types: ["anniversary"],
    tags: ["floral"],
    specs: [
      { key: "Size", value: '7" x 7"' },
      { key: "Paper", value: "300 gsm" },
    ],
  },
  {
    file: "img_03",
    title: "Web Invitation",
    description: "A modern digital invitation card for web use — print-ready and easy to customize.",
    subtitle: "Minimal · Digital",
    types: ["web-invitation"],
    tags: ["digital"],
    specs: [
      { key: "Size", value: "A4 digital" },
      { key: "Finish", value: "Print ready" },
    ],
  },
  {
    file: "img_04",
    title: "Video Invitation",
    description: "A dynamic animated video invitation for special occasions and ceremonies.",
    subtitle: "Animated · Embed",
    types: ["video-invitation"],
    tags: ["animated"],
    specs: [
      { key: "Length", value: "15 seconds" },
      { key: "Format", value: "MP4 / Mobile ready" },
    ],
  },
  {
    file: "img_05",
    title: "Digital Invitation",
    description: "A clean, fully digital invitation card with instant WhatsApp delivery.",
    subtitle: "PDF · Instant download",
    types: ["digital-invitation"],
    tags: ["digital", "instant"],
    specs: [
      { key: "Format", value: "PDF, 1 page" },
      { key: "Delivery", value: "Instant on WhatsApp" },
    ],
  },
  {
    file: "img_06",
    title: "General Invitation",
    description: "A clean and simple general-purpose invitation card for everyday uses.",
    subtitle: "White · Classic",
    types: ["other"],
    tags: ["modern"],
    specs: [
      { key: "Size", value: '5" x 7"' },
      { key: "Paper", value: "300 gsm" },
    ],
  },
];



const IMAGE_EXTS = [".png", ".jpg", ".jpeg", ".webp"];

async 
async function insertYazhiniCards(db: Db) {
  if ((await count(db, "cards")) > 0) return;

  if (await count(db, "cards") > 0) return;
  if (!fs.existsSync(SEED_ASSETS_DIR)) return;

  const typeIdBySlug = new Map<string, number>();
  for (const row of await db.prepare("SELECT id, slug FROM function_types").all() as {
    id: number;
    slug: string;
  }[]) {
    typeIdBySlug.set(row.slug, Number(row.id));
  }
  const tagIdBySlug = new Map<string, number>();
  for (const row of await db.prepare("SELECT id, slug FROM tags").all() as {
    id: number;
    slug: string;
  }[]) {
    tagIdBySlug.set(row.slug, Number(row.id));
  }

  const insertCard = await db.prepare(`
    INSERT INTO cards (slug, title, description, specs, images, cover_image,
      is_featured, status, sort_order, created_at, updated_at, deleted_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, NULL)
  `);
  const insertCft = db.prepare(
    "INSERT OR IGNORE INTO card_function_types (card_id, function_type_id) VALUES (?, ?)",
  );
  const insertCt = db.prepare(
    "INSERT OR IGNORE INTO card_tags (card_id, tag_id) VALUES (?, ?)",
  );

  const now = new Date();
  for (let index = 0; index < YAZHINI_CARDS.length; index++) {
    const sample = YAZHINI_CARDS[index];
    const filePath = findSeedAsset(sample.file);
    if (!filePath) continue;

    const image = await processSeedImage(filePath);
    image.alt = sample.title;
    image.order = 0;

    const slug = `yazhini-${index + 1}-${sample.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}`;

    const created = new Date(now.getTime() - index * 86400000).toISOString();
    const result = insertCard.run(
      slug,
      sample.title,
      sample.description,
      JSON.stringify(sample.specs),
      JSON.stringify([image]),
      image.url,
      sample.featured ? 1 : 0,
      index,
      created,
      created,
    );
    const cardId = Number(result.lastInsertRowid);
    for (const t of sample.types) {
      const id = typeIdBySlug.get(t);
      if (id) insertCft.run(cardId, id);
    }
    for (const t of sample.tags) {
      const id = tagIdBySlug.get(t);
      if (id) insertCt.run(cardId, id);
    }
  }
}

async function applyLogo(db: Db) {
  const logoUrl = await processLogo();
  if (!logoUrl) return;
  const row = db.prepare("SELECT value FROM settings WHERE key = ?").get("shop") as
    | { value: string }
    | undefined;
  if (!row) return;
  try {
    const settings = JSON.parse(row.value);
    settings.logo = logoUrl;
    await db.prepare(
      "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    ).run("shop", JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export async function seedDatabase(db: Db): Promise<void> {
  await insertTaxonomy(db);
  await insertSettings(db);
  await insertPromotions(db);
  await insertOffer(db);
  await insertYazhiniCards(db);
  await applyLogo(db);
  await insertReviews(db);
}

async function insertReviews(db: Db): Promise<void> {
  if (await count(db, "reviews") > 0) return;
  const insert = db.prepare(
    "INSERT INTO reviews (name, location, rating, text, status, is_featured, sort_order, created_at) VALUES (?, ?, ?, ?, 'approved', ?, ?, ?)",
  );
  const now = Date.now();
  const rows: [string, string, number, string, boolean, number, number][] = [
    [
      "Karthik R.",
      "Cheyyar",
      5,
      "The box wedding invitation we received for my parents' anniversary was stunning — the gold foil matched our theme perfectly.",
       true,
      0,
      2,
    ],
    [
      "Divya S.",
      "Arani",
      5,
      "Yazhini Cards printed our reception card beautifully. The floral border was exactly what we imagined.",
      true,
      1,
      1,
    ],
    [
      "Mohan P.",
      "Tiruvannamalai",
      4,
      "Great quality for the price and delivery was quick. The design team helped us tweak the wedding text.",
      false,
      2,
      0,
    ],
  ];
  for (const [name, location, rating, text, featured, order, daysAgo] of rows) {
    insert.run(name, location, rating, text, featured ? 1 : 0, order, new Date(now - daysAgo * 86400000).toISOString());
  }
}

