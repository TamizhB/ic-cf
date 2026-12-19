import { getDb } from "./db";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "./constants";
import type { CardImage } from "./types";

export class ImageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageError";
  }
}

function extFromMime(mime: string): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}

export function assertUploadAllowed(mime: string, size: number) {
  if (!ALLOWED_IMAGE_TYPES.includes(mime)) {
    throw new ImageError("Only JPG, PNG or WebP images are allowed.");
  }
  if (size > MAX_IMAGE_BYTES) {
    throw new ImageError("Each image must be 1.8 MB or smaller (Cloudflare D1 storage limit).");
  }
}

function toUint8Array(buffer: ArrayBuffer | Uint8Array): Uint8Array {
  return buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
}

/**
 * Store uploaded image in D1 (no R2, no local disk). 
 * Note: D1 has size limits; keep images reasonably small.
 */
export async function processImageUpload(
  buffer: ArrayBuffer | Uint8Array,
  mime: string,
  _watermark = "",
): Promise<CardImage> {
  const bytes = toUint8Array(buffer);
  assertUploadAllowed(mime, bytes.byteLength);

  const id = crypto.randomUUID();
  const ext = extFromMime(mime);
  const key = `cards/${id}.${ext}`;
  const db = await getDb();
  await db
    .prepare(
      "INSERT INTO uploads (key, content_type, data, size, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(key) DO UPDATE SET content_type=excluded.content_type, data=excluded.data, size=excluded.size, created_at=excluded.created_at",
    )
    .run(key, mime, bytes, bytes.byteLength, new Date().toISOString());

  const url = `/uploads/${key}`;
  return { id, url, medium: url, thumb: url, alt: "", order: 0 };
}

export async function deleteImageFiles(image: CardImage): Promise<void> {
  const keys = [image.url, image.medium, image.thumb]
    .filter((p) => p && p.startsWith("/uploads/"))
    .map((p) => p.replace("/uploads/", ""));
  const unique = [...new Set(keys)];
  if (!unique.length) return;
  const db = await getDb();
  for (const key of unique) {
    await db.prepare("DELETE FROM uploads WHERE key = ?").run(key);
  }
}

export async function getPublicFile(key: string): Promise<{ body: ArrayBuffer; contentType: string; size: number } | null> {
  const db = await getDb();
  const row = await db
    .prepare("SELECT content_type, data, size FROM uploads WHERE key = ?")
    .get<{ content_type: string; data: ArrayBuffer | Uint8Array | number[]; size: number }>(key);
  if (!row) return null;

  let body: ArrayBuffer;
  const data: any = row.data;
  if (data instanceof ArrayBuffer) {
    body = data;
  } else if (ArrayBuffer.isView(data)) {
    body = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
  } else if (Array.isArray(data)) {
    body = new Uint8Array(data).buffer;
  } else {
    // D1 may return object in some cases; try to handle
    body = new Uint8Array(Object.values(data)).buffer;
  }

  return { body, contentType: row.content_type || "application/octet-stream", size: Number(row.size || 0) };
}
