# Setlist Maker

![Image of SetlistTool](screenshot.png)

Setlist Maker helps musicians create setlists and export them as PDFs.

## Stack

- Next.js (Pages Router) + React 19
- NextAuth (Credentials) + Supabase Auth / Postgres
- `@react-pdf/renderer` for PDF preview/download

## Setup

1. Install dependencies

```bash
npm install
```

2. Copy env and fill values

```bash
cp .env.example .env.local
```

Required variables:

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser / RLS client |
| `SUPABASE_SERVICE_ROLE_KEY` | Server APIs (setlist, account delete, admin) |
| `NEXTAUTH_URL` | App origin (e.g. `http://localhost:3000`) |
| `NEXTAUTH_SECRET` | NextAuth JWT secret |
| `ADMIN_EMAILS` | Optional comma-separated admin allowlist |

3. Apply Supabase migrations (SQL Editor), in order:

- [`supabase/migrations/20260324_create_bands.sql`](supabase/migrations/20260324_create_bands.sql)
- [`supabase/migrations/20260324_create_songs.sql`](supabase/migrations/20260324_create_songs.sql)
- [`supabase/migrations/20260325_create_setlists.sql`](supabase/migrations/20260325_create_setlists.sql)
- [`supabase/migrations/20261222_logo_storage.sql`](supabase/migrations/20261222_logo_storage.sql)

If tables already exist in your project, skip or adapt with `if not exists` / policy drops as needed.

4. Run locally

```bash
npm run dev
```

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
npm test
```

## Notes

- Band / song CRUD uses the browser Supabase client (anon key + user JWT, RLS).
- Setlist persistence, account deletion, and admin overview use Next.js API routes with the service role after session checks.
- Band logos are stored in the public `band-logos` Storage bucket. Existing data-URL logos continue to display.
- Protected pages (`/`, `/settings`, `/admin`) require a NextAuth session via proxy.
- UI language defaults to English; switch with the JA / EN control.
