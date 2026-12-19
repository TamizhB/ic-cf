/// <reference types="@cloudflare/workers-types" />

interface CloudflareEnv {
  DB: D1Database;
  UPLOADS: R2Bucket;
  ASSETS: Fetcher;
  ADMIN_PASSPHRASE?: string;
  AUTH_SECRET?: string;
  SECURE_COOKIES?: string;
}
