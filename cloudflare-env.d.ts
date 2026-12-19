/// <reference types="@cloudflare/workers-types" />

interface CloudflareEnv {
  DB: D1Database;
  ASSETS: Fetcher;
  ADMIN_PASSPHRASE?: string;
  AUTH_SECRET?: string;
  SECURE_COOKIES?: string;
}
