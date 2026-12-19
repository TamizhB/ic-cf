import type { DatabaseSync } from "node:sqlite";
import { getDb } from "./db";
import { NEW_ARRIVAL_DAYS } from "./constants";
import { deleteImageFiles } from "./images";
import { slugify } from "./utils";
import type {
  Card,
  CardImage,
  CardPayload,
  CardSpec,
  Enquiry,
  FeaturedOffer,
  FunctionType,
  LinkType,
  Promotion,
  Review,
  Tag,
} from "./types";

type Row = Record<string, any>;

function parseJSON<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function bool(value: unknown): boolean {
  return value === 1 || value === true;
}

function rowToType(row: Row): FunctionType {
  return {
    id: Number(row.id),
    name: String(row.name),
    slug: String(row.slug),
    sort_order: Number(row.sort_order),
    is_visible: bool(row.is_visible),
  };
}

function rowToTag(row: Row): Tag {
  return {
    id: Number(row.id),
    name: String(row.name),
    slug: String(row.slug),
    sort_order: Number(row.sort_order),
    is_visible: bool(row.is_visible),
    is_system: bool(row.is_system),
  };
}

function rowToCard(row: Row, types: FunctionType[], tags: Tag[]): Card {
  const images = parseJSON<CardImage[]>(row.images, []);
  images.sort((a, b) => a.order - b.order);
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    description: String(row.description || ""),
    specs: parseJSON<CardSpec[]>(row.specs, []),
    images,
    cover_image: String(row.cover_image || images[0]?.url || ""),
    is_featured: bool(row.is_featured),
    status: row.status === "published" ? "published" : "draft",
    sort_order: Number(row.sort_order),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    deleted_at: row.deleted_at ? String(row.deleted_at) : null,
    types,
    tags,
  };
}

async function hydrate(db: DatabaseSync, rows: Row[]): Promise<Card[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => Number(r.id));
  const placeholders = ids.map(() => "?").join(",");
  const typeRows = db
    .prepare(
      `SELECT cft.card_id AS card_id, ft.* FROM card_function_types cft
       JOIN function_types ft ON ft.id = cft.function_type_id
       WHERE cft.card_id IN (${placeholders})`,
    )
    .all(...ids) as Row[];
  const tagRows = db
    .prepare(
      `SELECT ct.card_id AS card_id, t.* FROM card_tags ct
       JOIN tags t ON t.id = ct.tag_id
       WHERE ct.card_id IN (${placeholders})`,
    )
    .all(...ids) as Row[];

  return rows.map((row) => {
    const id = Number(row.id);
    const types = typeRows
      .filter((r) => Number(r.card_id) === id)
      .map(rowToType)
      .sort((a, b) => a.sort_order - b.sort_order);
    const tags = tagRows
      .filter((r) => Number(r.card_id) === id)
      .map(rowToTag)
      .sort((a, b) => a.sort_order - b.sort_order);
    return rowToCard(row, types, tags);
  });
}

// ---------------- cards ----------------

export interface ListCardsOptions {
  includeDrafts?: boolean;
  includeDeleted?: boolean;
  limit?: number;
}

export async function listCards(opts: ListCardsOptions = {}): Promise<Card[]> {
  const db = await getDb();
  const where: string[] = [];
  if (!opts.includeDeleted) where.push("deleted_at IS NULL");
  if (!opts.includeDrafts) where.push("status = 'published'");
  let sql = `SELECT * FROM cards`;
  if (where.length) sql += ` WHERE ${where.join(" AND ")}`;
  sql += ` ORDER BY is_featured DESC, sort_order ASC, datetime(created_at) DESC`;
  if (opts.limit) sql += ` LIMIT ${Number(opts.limit)}`;
  const rows = await db.prepare(sql).all() as Row[];
  return hydrate(db, rows);
}

export async function getCardBySlug(slug: string): Promise<Card | null> {
  const db = await getDb();
  const row = db
    .prepare("SELECT * FROM cards WHERE slug = ? AND deleted_at IS NULL")
    .get(slug) as Row | undefined;
  if (!row) return null;
  const [card] = await hydrate(db, [row]);
  return card ?? null;
}

export async function getCardById(id: number): Promise<Card | null> {
  const db = await getDb();
  const row = await db.prepare("SELECT * FROM cards WHERE id = ?").get(id) as Row | undefined;
  if (!row) return null;
  const [card] = await hydrate(db, [row]);
  return card ?? null;
}

async function uniqueSlug(
  db: DatabaseSync,
  base: string,
  excludeId?: number,
): Promise<string> {
  const root = base || "card";
  let slug = root;
  let i = 2;
  for (;;) {
    const row = excludeId
      ? (db
          .prepare("SELECT id FROM cards WHERE slug = ? AND id != ? AND deleted_at IS NULL")
          .get(slug, excludeId) as Row | undefined)
      : (db
          .prepare("SELECT id FROM cards WHERE slug = ? AND deleted_at IS NULL")
          .get(slug) as Row | undefined);
    if (!row) return slug;
    slug = `${root}-${i++}`;
  }
}

async function replaceJoins(
  db: DatabaseSync,
  cardId: number,
  typeIds: number[],
  tagIds: number[],
) {
  await db.prepare("DELETE FROM card_function_types WHERE card_id = ?").run(cardId);
  await db.prepare("DELETE FROM card_tags WHERE card_id = ?").run(cardId);
  const cft = await db.prepare(
    "INSERT OR IGNORE INTO card_function_types (card_id, function_type_id) VALUES (?, ?)",
  );
  for (const id of new Set(typeIds)) cft.run(cardId, Number(id));
  const ct = db.prepare(
    "INSERT OR IGNORE INTO card_tags (card_id, tag_id) VALUES (?, ?)",
  );
  for (const id of new Set(tagIds)) ct.run(cardId, Number(id));
}

export async function createCard(payload: CardPayload): Promise<Card> {
  const db = await getDb();
  const now = new Date().toISOString();
  const slug = await uniqueSlug(db, slugify(payload.slug || payload.title));
  const max = db.prepare("SELECT MAX(sort_order) AS m FROM cards").get() as { m: number | null };
  const sortOrder = Number(max.m || 0) + 1;
  const images = payload.images.length ? payload.images : [];
  const cover = images[0]?.url || "";
  const result = db
    .prepare(
      `INSERT INTO cards (slug, title, description, specs, images, cover_image,
        is_featured, status, sort_order, created_at, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
    )
    .run(
      slug,
      payload.title,
      payload.description,
      JSON.stringify(payload.specs),
      JSON.stringify(images),
      cover,
      payload.is_featured ? 1 : 0,
      payload.status,
      sortOrder,
      now,
      now,
    );
  const id = Number(result.lastInsertRowid);
  await replaceJoins(db, id, payload.type_ids, payload.tag_ids);
  const card = await getCardById(id);
  if (!card) throw new Error("Failed to create card");
  return card;
}

export async function updateCard(id: number, payload: CardPayload): Promise<Card | null> {
  const db = await getDb();
  const existing = await getCardById(id);
  if (!existing) return null;
  const slug = await uniqueSlug(db, slugify(payload.slug || payload.title), id);
  const images = payload.images.length ? payload.images : existing.images;
  const cover = images[0]?.url || "";
  await db.prepare(
    `UPDATE cards SET slug = ?, title = ?, description = ?, specs = ?,
       images = ?, cover_image = ?, is_featured = ?, status = ?, updated_at = ?
     WHERE id = ?`,
  ).run(
    slug,
    payload.title,
    payload.description,
    JSON.stringify(payload.specs),
    JSON.stringify(images),
    cover,
    payload.is_featured ? 1 : 0,
    payload.status,
    new Date().toISOString(),
    id,
  );
  await replaceJoins(db, id, payload.type_ids, payload.tag_ids);
  return getCardById(id);
}

export async function setCardImages(id: number, images: CardImage[]): Promise<void> {
  const db = await getDb();
  const cover = images[0]?.url || "";
  await db.prepare("UPDATE cards SET images = ?, cover_image = ?, updated_at = ? WHERE id = ?").run(
    JSON.stringify(images),
    cover,
    new Date().toISOString(),
    id,
  );
}

export async function softDeleteCard(id: number): Promise<void> {
  const db = await getDb();
  await db.prepare("UPDATE cards SET deleted_at = ?, updated_at = ? WHERE id = ?").run(
    new Date().toISOString(),
    new Date().toISOString(),
    id,
  );
}

export async function restoreCard(id: number): Promise<void> {
  const db = await getDb();
  await db.prepare("UPDATE cards SET deleted_at = NULL WHERE id = ?").run(id);
}

export async function hardDeleteCard(id: number): Promise<void> {
  const db = await getDb();
  const card = await getCardById(id);
  if (card) {
    for (const image of card.images) await deleteImageFiles(image);
  }
  await db.prepare("DELETE FROM card_function_types WHERE card_id = ?").run(id);
  await db.prepare("DELETE FROM card_tags WHERE card_id = ?").run(id);
  await db.prepare("DELETE FROM cards WHERE id = ?").run(id);
}

export async function purgeDeletedCards(): Promise<number> {
  const db = await getDb();
  const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const result = db
    .prepare("DELETE FROM cards WHERE deleted_at IS NOT NULL AND deleted_at < ?")
    .run(cutoff);
  return Number(result.changes);
}

export async function duplicateCard(id: number): Promise<Card | null> {
  const source = await getCardById(id);
  if (!source) return null;
  return createCard({
    title: `${source.title} (Copy)`.slice(0, 80),
    slug: `${source.slug}-copy`,
    description: source.description,
    specs: source.specs,
    images: source.images,
    is_featured: false,
    status: "draft",
    type_ids: source.types.map((t) => t.id),
    tag_ids: source.tags.map((t) => t.id),
  });
}

export async function reorderCards(ids: number[]): Promise<void> {
  const db = await getDb();
  const stmt = await db.prepare("UPDATE cards SET sort_order = ? WHERE id = ?");
  ids.forEach((id, index) => stmt.run(index, Number(id)));
}

export async function bulkAction(
  ids: number[],
  action: "publish" | "unpublish" | "delete" | "restore" | "add_tag",
  tagId?: number,
): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  for (const raw of ids) {
    const id = Number(raw);
    if (action === "publish") {
      db.prepare("UPDATE cards SET status = 'published', updated_at = ? WHERE id = ?").run(now, id);
    } else if (action === "unpublish") {
      await db.prepare("UPDATE cards SET status = 'draft', updated_at = ? WHERE id = ?").run(now, id);
    } else if (action === "delete") {
      await db.prepare("UPDATE cards SET deleted_at = ?, updated_at = ? WHERE id = ?").run(now, now, id);
    } else if (action === "restore") {
      await db.prepare("UPDATE cards SET deleted_at = NULL WHERE id = ?").run(id);
    } else if (action === "add_tag" && tagId) {
      await db.prepare(
        "INSERT OR IGNORE INTO card_tags (card_id, tag_id) VALUES (?, ?)",
      ).run(id, Number(tagId));
    }
  }
}

// ---------------- taxonomy ----------------

export async function listFunctionTypes(includeHidden = true): Promise<FunctionType[]> {
  const db = await getDb();
  const rows = db
    .prepare(
      `SELECT * FROM function_types ${includeHidden ? "" : "WHERE is_visible = 1"} ORDER BY sort_order ASC, name ASC`,
    )
    .all() as Row[];
  return rows.map(rowToType);
}

export async function listTags(includeHidden = true): Promise<Tag[]> {
  const db = await getDb();
  const rows = db
    .prepare(
      `SELECT * FROM tags ${includeHidden ? "" : "WHERE is_visible = 1"} ORDER BY sort_order ASC, name ASC`,
    )
    .all() as Row[];
  return rows.map(rowToTag);
}

export async function createFunctionType(name: string): Promise<FunctionType> {
  const db = await getDb();
  const max = await db.prepare("SELECT MAX(sort_order) AS m FROM function_types").get() as {
    m: number | null;
  };
  const result = db
    .prepare(
      "INSERT INTO function_types (name, slug, sort_order, is_visible) VALUES (?, ?, ?, 1)",
    )
    .run(name, await uniqueTypeSlug(db, name), Number(max.m || 0) + 1);
  const row = await db.prepare("SELECT * FROM function_types WHERE id = ?").get(Number(result.lastInsertRowid)) as Row;
  return rowToType(row);
}

async function uniqueTypeSlug(db: DatabaseSync, name: string): Promise<string> {
  const root = slugify(name) || "type";
  let slug = root;
  let i = 2;
  for (;;) {
    const row = await db.prepare("SELECT id FROM function_types WHERE slug = ?").get(slug);
    if (!row) return slug;
    slug = `${root}-${i++}`;
  }
}

async function uniqueTagSlug(db: DatabaseSync, name: string): Promise<string> {
  const root = slugify(name) || "tag";
  let slug = root;
  let i = 2;
  for (;;) {
    const row = await db.prepare("SELECT id FROM tags WHERE slug = ?").get(slug);
    if (!row) return slug;
    slug = `${root}-${i++}`;
  }
}

export async function updateFunctionType(
  id: number,
  patch: { name?: string; is_visible?: boolean; sort_order?: number },
): Promise<void> {
  const db = await getDb();
  const existing = await db.prepare("SELECT * FROM function_types WHERE id = ?").get(id) as Row | undefined;
  if (!existing) return;
  const name = patch.name ?? String(existing.name);
  const slug = patch.name ? await uniqueTypeSlug(db, name) : String(existing.slug);
  await db.prepare("UPDATE function_types SET name = ?, slug = ?, is_visible = ?, sort_order = ? WHERE id = ?").run(
    name,
    slug,
    patch.is_visible === undefined ? existing.is_visible : patch.is_visible ? 1 : 0,
    patch.sort_order ?? existing.sort_order,
    id,
  );
}

export async function functionTypeUsage(id: number): Promise<number> {
  const db = await getDb();
  const row = db
    .prepare("SELECT COUNT(*) AS c FROM card_function_types WHERE function_type_id = ?")
    .get(id) as { c: number };
  return Number(row.c);
}

export async function deleteFunctionType(id: number, force = false): Promise<{ ok: boolean; inUse: number }> {
  const db = await getDb();
  const inUse = await functionTypeUsage(id);
  if (inUse > 0 && !force) return { ok: false, inUse };
  await db.prepare("DELETE FROM card_function_types WHERE function_type_id = ?").run(id);
  await db.prepare("DELETE FROM function_types WHERE id = ?").run(id);
  return { ok: true, inUse };
}

export async function createTag(name: string, isSystem = false): Promise<Tag> {
  const db = await getDb();
  const max = await db.prepare("SELECT MAX(sort_order) AS m FROM tags").get() as { m: number | null };
  const result = db
    .prepare(
      "INSERT INTO tags (name, slug, sort_order, is_visible, is_system) VALUES (?, ?, ?, 1, ?)",
    )
    .run(name, await uniqueTagSlug(db, name), Number(max.m || 0) + 1, isSystem ? 1 : 0);
  const row = await db.prepare("SELECT * FROM tags WHERE id = ?").get(Number(result.lastInsertRowid)) as Row;
  return rowToTag(row);
}

export async function updateTag(
  id: number,
  patch: { name?: string; is_visible?: boolean; sort_order?: number },
): Promise<void> {
  const db = await getDb();
  const existing = await db.prepare("SELECT * FROM tags WHERE id = ?").get(id) as Row | undefined;
  if (!existing) return;
  const name = patch.name ?? String(existing.name);
  const slug = patch.name ? await uniqueTagSlug(db, name) : String(existing.slug);
  await db.prepare("UPDATE tags SET name = ?, slug = ?, is_visible = ?, sort_order = ? WHERE id = ?").run(
    name,
    slug,
    patch.is_visible === undefined ? existing.is_visible : patch.is_visible ? 1 : 0,
    patch.sort_order ?? existing.sort_order,
    id,
  );
}

export async function tagUsage(id: number): Promise<number> {
  const db = await getDb();
  const row = await db.prepare("SELECT COUNT(*) AS c FROM card_tags WHERE tag_id = ?").get(id) as { c: number };
  return Number(row.c);
}

export async function deleteTag(id: number, force = false): Promise<{ ok: boolean; inUse: number }> {
  const db = await getDb();
  const inUse = await tagUsage(id);
  if (inUse > 0 && !force) return { ok: false, inUse };
  await db.prepare("DELETE FROM card_tags WHERE tag_id = ?").run(id);
  await db.prepare("DELETE FROM tags WHERE id = ?").run(id);
  return { ok: true, inUse };
}

export async function reorderTaxonomy(
  kind: "types" | "tags",
  ids: number[],
): Promise<void> {
  const db = await getDb();
  const table = kind === "types" ? "function_types" : "tags";
  const stmt = await db.prepare(`UPDATE ${table} SET sort_order = ? WHERE id = ?`);
  ids.forEach((id, index) => stmt.run(index, Number(id)));
}

// ---------------- promotions ----------------

function rowToPromotion(row: Row): Promotion {
  return {
    id: Number(row.id),
    text: String(row.text),
    link_type: (row.link_type || "none") as LinkType,
    link_target: String(row.link_target || ""),
    starts_at: row.starts_at ? String(row.starts_at) : null,
    ends_at: row.ends_at ? String(row.ends_at) : null,
    sort_order: Number(row.sort_order),
    is_active: bool(row.is_active),
  };
}

export async function listPromotions(): Promise<Promotion[]> {
  const db = await getDb();
  const rows = db.prepare("SELECT * FROM promotions ORDER BY sort_order ASC, id ASC").all() as Row[];
  return rows.map(rowToPromotion);
}

export async function getActivePromotions(): Promise<Promotion[]> {
  const now = new Date();
  const all = await listPromotions();
  return all.filter((p) => {
    if (!p.is_active) return false;
    if (p.starts_at && new Date(p.starts_at) > now) return false;
    if (p.ends_at && new Date(p.ends_at) < now) return false;
    return true;
  });
}

export interface PromotionInput {
  text: string;
  link_type: LinkType;
  link_target: string;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
}

export async function createPromotion(input: PromotionInput): Promise<Promotion> {
  const db = await getDb();
  const max = await db.prepare("SELECT MAX(sort_order) AS m FROM promotions").get() as { m: number | null };
  const result = db
    .prepare(
      "INSERT INTO promotions (text, link_type, link_target, starts_at, ends_at, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .run(
      input.text,
      input.link_type,
      input.link_target,
      input.starts_at,
      input.ends_at,
      Number(max.m || 0) + 1,
      input.is_active ? 1 : 0,
    );
  const row = await db.prepare("SELECT * FROM promotions WHERE id = ?").get(Number(result.lastInsertRowid)) as Row;
  return rowToPromotion(row);
}

export async function updatePromotion(id: number, input: PromotionInput): Promise<void> {
  const db = await getDb();
  await db.prepare(
    "UPDATE promotions SET text = ?, link_type = ?, link_target = ?, starts_at = ?, ends_at = ?, is_active = ? WHERE id = ?",
  ).run(
    input.text,
    input.link_type,
    input.link_target,
    input.starts_at,
    input.ends_at,
    input.is_active ? 1 : 0,
    id,
  );
}

export async function deletePromotion(id: number): Promise<void> {
  const db = await getDb();
  await db.prepare("DELETE FROM promotions WHERE id = ?").run(id);
}

export async function reorderPromotions(ids: number[]): Promise<void> {
  const db = await getDb();
  const stmt = await db.prepare("UPDATE promotions SET sort_order = ? WHERE id = ?");
  ids.forEach((id, index) => stmt.run(index, Number(id)));
}

// ---------------- featured offer ----------------

function rowToOffer(row: Row): FeaturedOffer {
  return {
    id: Number(row.id),
    title: String(row.title || ""),
    description: String(row.description || ""),
    image: String(row.image || ""),
    button_label: String(row.button_label || "Enquire now"),
    link: String(row.link || ""),
    starts_at: row.starts_at ? String(row.starts_at) : null,
    ends_at: row.ends_at ? String(row.ends_at) : null,
    is_active: bool(row.is_active),
  };
}

export async function getOffer(): Promise<FeaturedOffer | null> {
  const db = await getDb();
  const row = db.prepare("SELECT * FROM featured_offer ORDER BY id ASC LIMIT 1").get() as Row | undefined;
  return row ? rowToOffer(row) : null;
}

export interface OfferInput {
  title: string;
  description: string;
  image: string;
  button_label: string;
  link: string;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
}

export async function upsertOffer(input: OfferInput): Promise<FeaturedOffer> {
  const db = await getDb();
  const existing = await getOffer();
  if (existing) {
    await db.prepare(
      "UPDATE featured_offer SET title = ?, description = ?, image = ?, button_label = ?, link = ?, starts_at = ?, ends_at = ?, is_active = ? WHERE id = ?",
    ).run(
      input.title,
      input.description,
      input.image,
      input.button_label,
      input.link,
      input.starts_at,
      input.ends_at,
      input.is_active ? 1 : 0,
      existing.id,
    );
  } else {
    await db.prepare(
      "INSERT INTO featured_offer (title, description, image, button_label, link, starts_at, ends_at, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    ).run(
      input.title,
      input.description,
      input.image,
      input.button_label,
      input.link,
      input.starts_at,
      input.ends_at,
      input.is_active ? 1 : 0,
    );
  }
  const offer = await getOffer();
  if (!offer) throw new Error("Failed to save offer");
  return offer;
}

// ---------------- enquiries ----------------

export async function createEnquiry(input: {
  name: string;
  phone: string;
  function_type: string;
  message: string;
  honeypot?: string;
}): Promise<Enquiry> {
  const db = await getDb();
  const now = new Date().toISOString();
  const result = db
    .prepare(
      "INSERT INTO enquiries (name, phone, function_type, message, honeypot, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .run(input.name, input.phone, input.function_type, input.message, input.honeypot || "", now);
  return {
    id: Number(result.lastInsertRowid),
    name: input.name,
    phone: input.phone,
    function_type: input.function_type,
    message: input.message,
    created_at: now,
  };
}

export async function listEnquiries(): Promise<Enquiry[]> {
  const db = await getDb();
  const rows = await db.prepare("SELECT * FROM enquiries ORDER BY datetime(created_at) DESC").all() as Row[];
  return rows.map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    phone: String(row.phone),
    function_type: String(row.function_type || ""),
    message: String(row.message || ""),
    created_at: String(row.created_at),
  }));
}

// ---------------- reviews ----------------

export interface ReviewInput {
  name: string;
  location: string;
  rating: number;
  text: string;
}

export async function createReview(input: ReviewInput): Promise<Review> {
  const db = await getDb();
  const now = new Date().toISOString();
  const result = db
    .prepare(
      "INSERT INTO reviews (name, location, rating, text, status, is_featured, sort_order, created_at) VALUES (?, ?, ?, ?, 'pending', 0, 0, ?)",
    )
    .run(input.name, input.location, input.rating, input.text, now);
  const id = Number(result.lastInsertRowid);
  const row = await db.prepare("SELECT * FROM reviews WHERE id = ?").get(id) as Row;
  return {
    id: Number(row.id),
    name: String(row.name),
    location: String(row.location || ""),
    rating: Number(row.rating || 5),
    text: String(row.text || ""),
    status: String(row.status || "pending") as Review["status"],
    is_featured: bool(row.is_featured),
    sort_order: Number(row.sort_order || 0),
    created_at: String(row.created_at),
  };
}

export async function listReviews(): Promise<Review[]> {
  const db = await getDb();
  const rows = db
    .prepare("SELECT * FROM reviews WHERE status = 'approved' ORDER BY is_featured DESC, sort_order ASC, datetime(created_at) DESC")
    .all() as Row[];
  return rows.map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    location: String(row.location || ""),
    rating: Number(row.rating || 5),
    text: String(row.text || ""),
    status: String(row.status || "pending") as Review["status"],
    is_featured: bool(row.is_featured),
    sort_order: Number(row.sort_order || 0),
    created_at: String(row.created_at),
  }));
}

export async function listAllReviews(): Promise<Review[]> {
  const db = await getDb();
  const rows = await db.prepare("SELECT * FROM reviews ORDER BY datetime(created_at) DESC").all() as Row[];
  return rows.map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    location: String(row.location || ""),
    rating: Number(row.rating || 5),
    text: String(row.text || ""),
    status: String(row.status || "pending") as Review["status"],
    is_featured: bool(row.is_featured),
    sort_order: Number(row.sort_order || 0),
    created_at: String(row.created_at),
  }));
}

export async function updateReview(
  id: number,
  input: Partial<ReviewInput> & { status?: string; is_featured?: boolean },
): Promise<Review | null> {
  const db = await getDb();
  await db.prepare("UPDATE reviews SET name = ?, location = ?, rating = ?, text = ?, status = ?, is_featured = ? WHERE id = ?").run(
    input.name ?? "Anonymous",
    input.location ?? "",
    input.rating ?? 5,
    input.text ?? "",
    input.status ?? "approved",
    input.is_featured ? 1 : 0,
    id,
  );
  const row = await db.prepare("SELECT * FROM reviews WHERE id = ?").get(id) as Row;
  return {
    id: Number(row.id),
    name: String(row.name),
    location: String(row.location || ""),
    rating: Number(row.rating || 5),
    text: String(row.text || ""),
    status: String(row.status || "pending") as Review["status"],
    is_featured: bool(row.is_featured),
    sort_order: Number(row.sort_order || 0),
    created_at: String(row.created_at),
  };
}

export async function deleteReview(id: number): Promise<void> {
  const db = await getDb();
  await db.prepare("DELETE FROM reviews WHERE id = ?").run(id);
}

export async function setReviewFeatured(id: number, isFeatured: boolean): Promise<void> {
  const db = await getDb();
  await db.prepare("UPDATE reviews SET is_featured = ? WHERE id = ?").run(isFeatured ? 1 : 0, id);
}

export async function setReviewStatus(id: number, status: string): Promise<void> {
  const db = await getDb();
  await db.prepare("UPDATE reviews SET status = ? WHERE id = ?").run(status, id);
}


export { NEW_ARRIVAL_DAYS };
