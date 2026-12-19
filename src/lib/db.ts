import { getCloudflareContext } from "@opennextjs/cloudflare";

type SqlValue = string | number | null | boolean | Uint8Array | ArrayBuffer;

export interface DbRunResult {
  changes: number;
  lastInsertRowid: number | string | null;
}

interface DbStatement {
  get<T = any>(...args: SqlValue[]): Promise<T>;
  all<T = any>(...args: SqlValue[]): Promise<T[]>;
  run(...args: SqlValue[]): Promise<DbRunResult>;
}

export interface Db {
  prepare(sql: string): DbStatement;
  exec(sql: string): Promise<void>;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS function_types (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  is_system INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS cards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  specs TEXT NOT NULL DEFAULT '[]',
  images TEXT NOT NULL DEFAULT '[]',
  cover_image TEXT NOT NULL DEFAULT '',
  is_featured INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS card_function_types (
  card_id INTEGER NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  function_type_id INTEGER NOT NULL REFERENCES function_types(id) ON DELETE CASCADE,
  PRIMARY KEY (card_id, function_type_id)
);

CREATE TABLE IF NOT EXISTS card_tags (
  card_id INTEGER NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (card_id, tag_id)
);

CREATE TABLE IF NOT EXISTS promotions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  link_type TEXT NOT NULL DEFAULT 'none',
  link_target TEXT NOT NULL DEFAULT '',
  starts_at TEXT,
  ends_at TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS featured_offer (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  button_label TEXT NOT NULL DEFAULT 'Enquire now',
  link TEXT NOT NULL DEFAULT '',
  starts_at TEXT,
  ends_at TEXT,
  is_active INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  function_type TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  card_id INTEGER,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS login_attempts (
  key TEXT PRIMARY KEY,
  fails INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'hidden')),
  is_featured INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS uploads (
  key TEXT PRIMARY KEY,
  content_type TEXT NOT NULL DEFAULT 'application/octet-stream',
  data BLOB NOT NULL,
  size INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_cards_status ON cards(status, deleted_at);
CREATE INDEX IF NOT EXISTS idx_cards_featured ON cards(is_featured);
CREATE INDEX IF NOT EXISTS idx_cards_sort ON cards(sort_order DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_created ON enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_status ON reviews(status, sort_order, created_at DESC);
`;

let schemaReady: Promise<void> | null = null;

async function getD1(): Promise<D1Database> {
  const { env } = await getCloudflareContext({ async: true });
  const db = (env as unknown as { DB?: D1Database }).DB;
  if (!db) throw new Error("D1 binding 'DB' is missing. Configure wrangler.jsonc d1_databases.");
  return db;
}

function wrapD1(d1: D1Database): Db {
  return {
    prepare(sql: string): DbStatement {
      const stmt = d1.prepare(sql);
      return {
        async get<T = any>(...args: SqlValue[]) {
          const r = await stmt.bind(...args).first<T>();
          return (r ?? undefined) as T;
        },
        async all<T = any>(...args: SqlValue[]) {
          const r = await stmt.bind(...args).all<T>();
          return (r.results ?? []) as T[];
        },
        async run(...args: SqlValue[]) {
          const r = await stmt.bind(...args).run();
          return {
            changes: r.meta?.changes ?? 0,
            lastInsertRowid: (r.meta?.last_row_id ?? null) as number | string | null,
          };
        },
      };
    },
    async exec(sql: string) {
      // Run statements one by one for compatibility.
      const statements = sql
        .split(';')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
      for (const stmt of statements) {
        await d1.prepare(stmt).run();
      }
    },
  };
}

async function ensureSchema(db: Db) {
  if (!schemaReady) {
    schemaReady = (async () => {
      await db.exec(SCHEMA);
      const { seedDatabase } = await import("./seed");
      await seedDatabase(db);
    })().catch((err) => {
      schemaReady = null;
      throw err;
    });
  }
  await schemaReady;
}

export async function getDb(): Promise<Db> {
  const db = wrapD1(await getD1());
  await ensureSchema(db);
  return db;
}
