# Yazhini Cards & Prints (Cloudflare version)

This is the **Cloudflare** refactor of the invitation card shop (Next.js).
It uses **Cloudflare D1** (database) and **R2** (uploads) instead of local disk/SQLite.

Original Node/disk version: https://github.com/TamizhB/ic.git

## Stack

- Next.js (App Router)
- OpenNext for Cloudflare (`@opennextjs/cloudflare`)
- Cloudflare D1 (SQLite-compatible DB)
- Cloudflare R2 (image uploads)
- No local disk storage required

## Setup

1. Install dependencies
```bash
npm install
```

2. Create D1 database
```bash
npx wrangler d1 create yazhini-cards-db
```
Copy the database id into `wrangler.jsonc` (`d1_databases[0].database_id`).

3. Apply schema (optional; app also auto-creates tables on first request)
```bash
npx wrangler d1 execute yazhini-cards-db --file=./schema.sql
```

4. Create R2 bucket
```bash
npx wrangler r2 bucket create yazhini-cards-uploads
```

5. Set secrets
```bash
npx wrangler secret put AUTH_SECRET
npx wrangler secret put ADMIN_PASSPHRASE
```

## Local preview (Cloudflare)

```bash
npm run preview
```

## Deploy

```bash
npm run deploy
```

## Notes

- Uploads are stored in R2 (no persistent server disk needed).
- DB is D1 (managed SQLite).
- Image resizing/watermarking via `sharp` was removed for Workers compatibility; uploaded images are stored as-is.
- Admin: `/admin` (default passphrase `admin123` unless `ADMIN_PASSPHRASE` is set).
