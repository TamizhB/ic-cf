# Cloudflare deploy checklist (ic-cf, D1-only / no R2)

## 1) Cloudflare dashboard
- Create D1 database: `yazhini-cards-db`
- Copy the D1 `database_id`

## 2) Update config
Edit `wrangler.jsonc` and replace:
`REPLACE_WITH_D1_DATABASE_ID` with your real D1 database_id.

Commit and push.

## 3) Apply DB schema (from your terminal)
```bash
npx wrangler d1 execute yazhini-cards-db --remote --file=./schema.sql
```

## 4) Connect repo to Cloudflare Workers Builds
Workers & Pages -> Create -> Worker -> Connect GitHub repo `TamizhB/ic-cf`

Build settings:
- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`

Important:
- Worker name must match `wrangler.jsonc` name (`yazhini-cards`).
- Keep `nodejs_compat` flag.

## 5) After first deploy, set secrets
Dashboard -> Worker -> Settings -> Variables and Secrets (or CLI):
```bash
npx wrangler secret put AUTH_SECRET
npx wrangler secret put ADMIN_PASSPHRASE
```

## 6) Verify
- `/` loads homepage
- `/admin` login works
- upload an image in admin, redeploy/check later: image still loads (stored in D1)
- data persists (D1)

## Notes
- This version uses **D1 only** (no R2, no local disk). Uploads are stored as blobs in D1.
- Keep uploaded images small (D1 row/size limits apply).
- If SSR pages return 1102 on Free plan, CPU limit may be the cause.