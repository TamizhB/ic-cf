import { getCloudflareContext } from "@opennextjs/cloudflare";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "./constants";
import type { CardImage } from "./types";

export class ImageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageError";
  }
}

function getBucket(): R2Bucket {
  const { env } = getCloudflareContext();
  const bucket = (env as unknown as { UPLOADS?: R2Bucket }).UPLOADS;
  if (!bucket) throw new Error("R2 binding 'UPLOADS' is missing. Configure wrangler.jsonc r2_buckets.");
  return bucket;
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
    throw new ImageError("Each image must be 10 MB or smaller.");
  }
}

/**
 * Store uploaded image in R2. (No server-side resizing on Cloudflare Workers.)
 */
export async function processImageUpload(
  buffer: ArrayBuffer | Uint8Array,
  mime: string,
  _watermark = "",
): Promise<CardImage> {
  const size = buffer instanceof ArrayBuffer ? buffer.byteLength : buffer.byteLength;
  assertUploadAllowed(mime, size);

  const id = crypto.randomUUID();
  const ext = extFromMime(mime);
  const key = `cards/${id}.${ext}`;
  const bucket = getBucket();
  await bucket.put(key, buffer, {
    httpMetadata: { contentType: mime, cacheControl: "public, max-age=31536000, immutable" },
  });

  const url = `/uploads/${key}`;
  return {
    id,
    url,
    medium: url,
    thumb: url,
    alt: "",
    order: 0,
  };
}

export async function deleteImageFiles(image: CardImage): Promise<void> {
  const bucket = getBucket();
  const keys = [image.url, image.medium, image.thumb]
    .filter((p) => p && p.startsWith("/uploads/"))
    .map((p) => p.replace("/uploads/", ""));
  const unique = [...new Set(keys)];
  if (unique.length) await bucket.delete(unique);
}

export async function putPublicFile(key: string, body: ArrayBuffer | Uint8Array | string, contentType: string) {
  const bucket = getBucket();
  await bucket.put(key, body, { httpMetadata: { contentType, cacheControl: "public, max-age=31536000, immutable" } });
  return `/uploads/${key}`;
}

export async function getPublicFile(key: string) {
  const bucket = getBucket();
  return bucket.get(key);
}
