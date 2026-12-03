# Indian Journal of Multidisciplinary Science & Humanities (IJMSH)

A monthly, online, open-access scholarly journal published from Bhopal, Madhya Pradesh. Built with Next.js (App Router, static export), Tailwind CSS v4, Radix UI, Framer Motion, and Cloudflare Pages Functions + D1 + R2 + Turnstile.

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router, `output: "export"`), TypeScript (strict), Tailwind CSS v4, Radix Dialog/Slot, Lucide Icons, Framer Motion (`prefers-reduced-motion` aware), `next-themes`, `react-hook-form` + `zod`
- **Fonts (`next/font/google`):** Playfair Display, Source Serif 4, Inter, Noto Sans Devanagari (`lang="hi"`)
- **Backend (Cloudflare Pages Functions in `/functions`):**
  - `GET /api/articles` & `POST /api/articles` — Lists approved submitted articles filtered by `issue` / `volume`, and accepts multipart manuscript PDF submissions with Turnstile verification, rate limiting, Zod validation, and `%PDF-` magic-byte verification
  - `GET /api/articles/[id]/pdf` — Streams approved article PDFs from R2 (`inline` preview or `?download=1` attachment) and increments D1 `download_count`
  - `GET /api/admin/articles`, `PATCH/DELETE /api/admin/articles/[id]`, `GET /api/admin/articles/[id]/preview` — Moderation endpoints protected by `Bearer ADMIN_TOKEN` (constant-time verification), allowing editors to assign/confirm the target Volume & Issue before approving
  - `POST /api/contact` — Turnstile-protected contact form persisted to D1
- **Storage:** Cloudflare D1 (`DB` binding) + Cloudflare R2 (`PDF_BUCKET` binding)

---

## Local Development

### 1. Install dependencies
```bash
npm install
```

### 2. Run UI-only dev server
```bash
npm run dev
```
Open `http://localhost:3000`. Note that `/api/*` endpoints require Cloudflare Wrangler (step 3).

### 3. Build static export & run full-stack locally with R2 + D1
```bash
# Apply D1 schema locally
npx wrangler d1 migrations apply ijmsh-db --local

# Build static Next.js output into ./out
npm run build

# Create .dev.vars for local secrets (never commit this file)
# TURNSTILE_SECRET=1x0000000000000000000000000000000AA
# ADMIN_USERNAME=admin
# ADMIN_PASSWORD=change-this-password
# ADMIN_SESSION_SECRET=local-dev-session-secret
# IP_HASH_SALT=local-dev-salt
# ENVIRONMENT=development

# Start Cloudflare Pages dev server with local D1 and R2 bindings
npx wrangler pages dev out
```

---

## Testing & Quality Checks

```bash
npm run typecheck
npm run lint
npm test        # Vitest unit tests (validation, sanitization, %PDF- magic bytes)
npm run test:e2e # Playwright submit-article smoke test (mocked /api/articles)
```

---

## Cloudflare Pages Deployment Guide

### Step 1: Create R2 Bucket
```bash
npx wrangler r2 bucket create ijmsh-pdfs
npx wrangler r2 bucket create ijmsh-pdfs-preview
```

### Step 2: Create D1 Database & Run Migrations
```bash
npx wrangler d1 create ijmsh-db
```
Copy the printed `database_id` into `wrangler.toml` under `[[d1_databases]]` (`database_id = "..."`), then apply the schema migration:
```bash
npx wrangler d1 migrations apply ijmsh-db --remote
```

### Step 3: Add Cloudflare Turnstile Keys & Environment Variables
1. In Cloudflare Dashboard → **Turnstile** → **Add widget**, add your domain (e.g., `ijmsh.org` and `*.pages.dev`).
2. Set build/environment variables in Cloudflare Pages:
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY=<your-site-key>`
   - `NEXT_PUBLIC_SITE_URL=https://ijmsh.org`
   - `NODE_VERSION=20`

### Step 4: Set Encrypted Secrets
Never commit secrets to Git or `wrangler.toml`:
```bash
npx wrangler pages secret put TURNSTILE_SECRET --project-name ijmsh-journal
npx wrangler pages secret put ADMIN_USERNAME --project-name ijmsh-journal
npx wrangler pages secret put ADMIN_PASSWORD --project-name ijmsh-journal
npx wrangler pages secret put ADMIN_SESSION_SECRET --project-name ijmsh-journal
npx wrangler pages secret put IP_HASH_SALT --project-name ijmsh-journal
```

### Step 5: Connect GitHub Repository & Build Settings
- **Framework preset:** Next.js (Static HTML Export)
- **Build command:** `npm run build`
- **Build output directory:** `out`
- Confirm **D1 (`DB`)** and **R2 (`PDF_BUCKET`)** bindings under **Settings → Functions → Bindings**.

### Security Upgrade Recommendation for `/admin/`
For production, place **Cloudflare Access** in front of `/admin/*` and `/api/admin/*` in addition to the Bearer `ADMIN_TOKEN`.
