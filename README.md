# Yazhini Cards & Prints (Cloudflare D1-only version)

Cloudflare refactor of the invitation card shop (Next.js).
Uses **Cloudflare D1** for both database and uploaded images (stored as BLOBs) — **no R2, no local disk**.

Original Node/disk version: https://github.com/TamizhB/ic.git

## Stack
- Next.js (App Router)
- OpenNext for Cloudflare (`@opennextjs/cloudflare`)
- Cloudflare D1 (DB + image blob storage)

## Setup
1. Install
```bash
npm install
```

2. Create D1 database
```bash
npx wrangler d1 create yazhini-cards-db
```
Copy the database id into `wrangler.jsonc` (`d1_databases[0].database_id`).

3. Apply schema
```bash
npx wrangler d1 execute yazhini-cards-db --remote --file=./schema.sql
```

4. Set secrets
```bash
npx wrangler secret put AUTH_SECRET
npx wrangler secret put ADMIN_PASSPHRASE
```

## Deploy
```bash
npm run deploy
```

## Notes
- No R2 required. Uploads are stored in D1 (`uploads` table) as blobs.
- D1 has size limits; keep uploaded images reasonably small.
- Image resizing/watermarking (`sharp`) removed for Workers compatibility.
- Admin: `/admin` (default `admin123` unless `ADMIN_PASSPHRASE` is set).
Deployed via Cloudflare Workers Builds.

