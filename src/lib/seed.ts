import bcrypt from "bcryptjs";
import type { Db } from "./db";
import { DEFAULT_SETTINGS, DEFAULT_TAGS, DEFAULT_TYPES } from "./constants";
import type { CardImage } from "./types";

async function count(db: Db, table: string): Promise<number> {
  const row = await db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get<{ c: number }>();
  return Number(row?.c || 0);
}

async function insertSettings(db: Db) {
  const existing = await db.prepare("SELECT value FROM settings WHERE key = ?").get<{ value: string }>("shop");
  if (!existing) {
    await db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run("shop", JSON.stringify(DEFAULT_SETTINGS));
  }
  const pass = await db.prepare("SELECT value FROM settings WHERE key = ?").get<{ value: string }>("admin_pass_hash");
  if (!pass) {
    const passphrase = process.env.ADMIN_PASSPHRASE || "admin123";
    await db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run(
      "admin_pass_hash",
      bcrypt.hashSync(passphrase, 10),
    );
  }
}

async function insertTaxonomy(db: Db) {
  if ((await count(db, "function_types")) === 0) {
    const stmt = db.prepare("INSERT INTO function_types (name, slug, sort_order, is_active) VALUES (?, ?, ?, 1)");
    for (let i = 0; i < DEFAULT_TYPES.length; i++) {
      const t = DEFAULT_TYPES[i];
      await stmt.run(t.name, t.slug, i);
    }
  }
  if ((await count(db, "tags")) === 0) {
    const stmt = db.prepare("INSERT INTO tags (name, slug, sort_order, is_active, is_system) VALUES (?, ?, ?, 1, ?)");
    for (let i = 0; i < DEFAULT_TAGS.length; i++) {
      const t = DEFAULT_TAGS[i];
      await stmt.run(t.name, t.slug, i, t.is_system ? 1 : 0);
    }
  }
}

async function insertPromotions(db: Db) {
  if ((await count(db, "promotions")) > 0) return;
  const stmt = db.prepare("INSERT INTO promotions (text, link_type, link_target, starts_at, ends_at, sort_order, is_active) VALUES (?, ?, ?, NULL, NULL, ?, 1)");
  await stmt.run("Festive season: special offers on wedding card orders", "contact", "/contact", 0);
  await stmt.run("New designs: Classic box wedding cards now available", "filter", "type=wedding", 1);
  await stmt.run("Visit our shop for personalised consultations", "contact", "/contact", 2);
}

async function insertOffer(db: Db) {
  const row = await db.prepare("SELECT id FROM featured_offer LIMIT 1").get<{ id: number }>();
  if (row) return;
  await db.prepare("INSERT INTO featured_offer (title, description, image, button_label, link, starts_at, ends_at, is_active) VALUES (?, ?, ?, ?, ?, NULL, NULL, 1)").run(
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
  types: string[];
  tags: string[];
  description: string;
  specs: { key: string; value: string }[];
  featured?: boolean;
}

const YAZHINI_CARDS: YazhiniCard[] = [
  { file: "img_01", title: "Royal Navy Wedding Invitation", types: ["wedding", "engagement"], tags: ["royal", "premium", "trending"], description: "A striking navy invitation with antique gold motifs, a graceful arch illustration and a satin ribbon.", specs: [{ key: "Style", value: "Box / card" }, { key: "Palette", value: "Navy & gold" }], featured: true },
  { file: "img_02", title: "Floral Baby Shower Invite", types: ["baby-shower"], tags: ["floral", "new-arrival", "trending"], description: "A soft floral baby shower invitation with delicate pink blooms and warm festive detailing.", specs: [{ key: "Style", value: "Open invitation" }, { key: "Palette", value: "Blush & rose" }], featured: true },
  { file: "img_03", title: "Baby Shower Ceremony Card", types: ["baby-shower"], tags: ["floral", "modern"], description: "An elegant floral-framed baby shower card with a keepsake photograph and traditional detailing.", specs: [{ key: "Style", value: "Portrait invitation" }, { key: "Palette", value: "Ivory & botanical green" }] },
  { file: "img_04", title: "Housewarming Invitation", types: ["housewarming"], tags: ["traditional", "classic"], description: "A traditional housewarming invitation featuring a charming home illustration and warm festive colours.", specs: [{ key: "Style", value: "Flat invitation" }, { key: "Palette", value: "Saffron & red" }] },
  { file: "img_05", title: "Little Krishna Birthday Card", types: ["birthday"], tags: ["traditional", "trending"], description: "A charming birthday invitation with a playful Little Krishna illustration and festive bunting.", specs: [{ key: "Style", value: "Flat invitation" }, { key: "Palette", value: "Cream & marigold" }], featured: true },
  { file: "img_06", title: "Happy Birthday Celebration Card", types: ["birthday"], tags: ["modern", "new-arrival"], description: "A playful birthday invitation with bright panels, ribbons and a photo keepsake for the little one.", specs: [{ key: "Style", value: "Tag invitation" }, { key: "Palette", value: "Plum & pink" }] },
  { file: "img_07", title: "Temple Wedding Invitation", types: ["wedding"], tags: ["traditional", "classic"], description: "A traditional South Indian wedding invitation with a temple-gopuram illustration and classic red border.", specs: [{ key: "Style", value: "Flat invitation" }, { key: "Palette", value: "Red & cream" }] },
  { file: "img_08", title: "Classic Gold Wedding Card", types: ["wedding"], tags: ["classic", "premium"], description: "A timeless gold-and-ivory wedding invitation with traditional couple artwork and fine ornamental detailing.", specs: [{ key: "Style", value: "Folded invitation" }, { key: "Palette", value: "Gold & ivory" }], featured: true },
];

async function insertYazhiniCards(db: Db) {
  if ((await count(db, "cards")) > 0) return;
  const types = await db.prepare("SELECT id, slug FROM function_types").all<{ id: number; slug: string }>();
  const tags = await db.prepare("SELECT id, slug FROM tags").all<{ id: number; slug: string }>();
  const typeIdBySlug = new Map(types.map((r) => [r.slug, Number(r.id)]));
  const tagIdBySlug = new Map(tags.map((r) => [r.slug, Number(r.id)]));
  const insertCard = db.prepare(`INSERT INTO cards (slug, title, description, specs, images, cover_image, is_featured, status, sort_order, created_at, updated_at, deleted_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, NULL)`);
  const insertCft = db.prepare("INSERT OR IGNORE INTO card_function_types (card_id, function_type_id) VALUES (?, ?)");
  const insertCt = db.prepare("INSERT OR IGNORE INTO card_tags (card_id, tag_id) VALUES (?, ?)");

  const now = new Date();
  for (let index = 0; index < YAZHINI_CARDS.length; index++) {
    const sample = YAZHINI_CARDS[index];
    const ext = sample.file === "img_01" ? "png" : "jpg";
    const url = `/seed-assets/yazhini/${sample.file}.${ext}`;
    const image: CardImage = { id: `seed-${sample.file}`, url, medium: url, thumb: url, alt: sample.title, order: 0 };
    const created = new Date(now.getTime() - index * 3600000).toISOString();
    const result = await insertCard.run(
      `yazhini-${index + 1}-${sample.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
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
    const cardId = Number((result as any).lastInsertRowid);
    for (const t of sample.types) { const id = typeIdBySlug.get(t); if (id) await insertCft.run(cardId, id); }
    for (const t of sample.tags) { const id = tagIdBySlug.get(t); if (id) await insertCt.run(cardId, id); }
  }
}

async function insertReviews(db: Db): Promise<void> {
  if ((await count(db, "reviews")) > 0) return;
  const insert = db.prepare("INSERT INTO reviews (name, location, rating, text, status, is_featured, sort_order, created_at) VALUES (?, ?, ?, ?, 'approved', ?, ?, ?)");
  const now = Date.now();
  const rows: [string, string, number, string, boolean, number, number][] = [
    ["Karthik R.", "Cheyyar", 5, "The box wedding invitation we received for my parents' anniversary was stunning - the gold foil matched our theme perfectly.", true, 0, 2],
    ["Divya S.", "Arani", 5, "Yazhini Cards printed our reception card beautifully. The floral border was exactly what we imagined.", true, 1, 5],
    ["Mohan P.", "Tiruvannamalai", 4, "Great quality for the price and delivery was quick. The design team helped us tweak the wedding text.", false, 2, 8],
  ];
  for (const [name, location, rating, text, featured, order, daysAgo] of rows) {
    await insert.run(name, location, rating, text, featured ? 1 : 0, order, new Date(now - daysAgo * 86400000).toISOString());
  }
}

export async function seedDatabase(db: Db): Promise<void> {
  await insertSettings(db);
  await insertTaxonomy(db);
  await insertPromotions(db);
  await insertOffer(db);
  await insertYazhiniCards(db);
  await insertReviews(db);
}
