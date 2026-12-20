# WP Plugin Check

WordPress Plugin Health & Replacement Directory. Next.js App Router site for closed, security-closed, and stale WordPress.org plugins, with vetted replacements.

## Stack

- Next.js App Router, TypeScript, Tailwind CSS
- Neon Postgres (`DATABASE_URL` or `POSTGRES_URL`)
- Resend for newsletter signups and sponsor inquiry mail

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

On the first request, `ensureDatabaseReady()` creates tables and seeds `data/seed-plugins.json` with `INSERT ... ON CONFLICT (slug) DO NOTHING`.

## Environment variables

- `DATABASE_URL` or `POSTGRES_URL`
- `ADMIN_TOKEN`
- `RESEND_API_KEY`
- `RESEND_AUDIENCE_ID`
- `RESEND_FROM_EMAIL`
- `OWNER_EMAIL`
- `BOT_EMAIL`
- `NEXT_PUBLIC_SITE_URL` (optional)

Admin routes require `Authorization: Bearer <ADMIN_TOKEN>`.

## Scripts

- `npm run dev`
- `npm run lint`
- `npm run build`
