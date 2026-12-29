# PosterDeck

A friendly, rounded-theme, full-stack poster community: **216 seeded poster ideas**, an image-utility suite (background remover + PNG/JPG converter), an **AI Poster Studio strictly limited to 2 generations/day**, and public creator profiles with direct-sale contact fields (Instagram/X, email, WhatsApp, UPI, storefront).

Built with **Next.js 14 (App Router) + TypeScript + Tailwind CSS**.

## Run it

> **Releasing/deploying?** See **[DEPLOY.md](./DEPLOY.md)** — Docker (Railway/Render/Fly/VPS) and Vercel steps, plus the production checklist.

```bash
npm install
npm run dev     # http://localhost:3000  (binds 0.0.0.0:3000)
# or production:
npm run build && npm run start
```

**Demo account:** click *Sign in → "One-click demo account"* (creates `@you.atelier`, `demo@posterdeck.studio / demo1234`). Registering a real account works the same way.

## What's inside

| Area | Implementation |
|---|---|
| **Poster Vault (216 ideas)** | `lib/seed.ts` deterministically seeds 216 ideas across Cult Cinema, Movies & TV Shows (36 streaming/binge key-art concepts), Sci-Fi & Neo-Noir, Classic & JDM Cars, Formula & Retro Racing, Drift Culture, Motorcycles, Typography, Vintage Travel — each with brief, aspect, palette, tags, creator, copy/download/AI counts. Search, category + tag filters, Trending/Newest/Most-Copied sort, bookmarks (localStorage), detail drawer. Cover art is generated per-idea as SVG (`components/PosterArt.tsx`) and downloadable as a real PNG via Canvas (`lib/posterCanvas.ts`). |
| **Submit Idea** | Modal with live cover preview, palette presets + custom swatches. Persists server-side (`POST /api/ideas`, signed-in users only) and appears at the top of the vault. |
| **Background Remover** | Drag & drop, corner-colour sampling with tolerance slider + feathered alpha edge, checkerboard/before/white/ink preview, instant transparent PNG. Runs 100% in-browser. |
| **PNG ↔ JPG Converter** | Batch queue, per-file target format, global JPG quality slider, original-vs-converted size bars, per-file download. In-browser Canvas. |
| **AI Poster Studio** | Prompt + 6 style presets (Movie Poster, Cinematic Car, Vintage Racing, Neon Noir, JDM Night Run, Risograph Zine) + 4 aspect ratios. **Strict 2/day:** `POST /api/generations` stamps the credit server-side *before* rendering — keyed by signed-in user id, or guest id for anonymous browsing — and returns `429` once exhausted, with a midnight (Asia/Kolkata) reset + live countdown in the top bar and studio. Rendering is procedural Canvas poster art driven by your prompt. |
| **Creator profiles** | Public pages at `/creator/[handle]`: avatar, bio, gallery of their posters, availability, sales note, and contact panel (Instagram, X, email, WhatsApp deep-link, tap-to-copy UPI, storefront) plus a prefilled inquiry composer (WhatsApp/email). 12 seeded creators; registered users get profiles automatically. |
| **Profile editor** | Signed-in users edit bio, specialty, all contact/sales fields, availability and avatar colour; manage/delete their published ideas. |
| **Auth & storage** | Salted SHA-256 passwords, HttpOnly session cookies, and a file-backed store (`lib/store.ts` → `data/db.json`) behind a small repository surface (`loadDB/saveDB`, generations counters) — swap those functions for Postgres/Supabase tables + object storage in production without touching the API routes. Uploaded poster concepts are represented as generated cover art rendered from the idea's palette/brief. |

## API routes

- `GET /api/ideas` · `POST /api/ideas` (auth) · `DELETE /api/ideas` (owner)
- `GET/POST /api/auth` — session, login, register, demo, logout
- `GET/POST /api/generations` — quota status / consume (2/day, server-enforced)
- `GET /api/creators?handle=` — directory + public profiles
- `POST /api/profile` — creator profile editor (auth)

## Design

A friendly, rounded redesign: warm ivory paper `#FDF6EE` with soft peach/lilac/blue ambient gradients, soft indigo ink `#2B2D42`, coral `#FF6B6B`, friendly blue `#5B8DEF` and teal accents; Poppins display type + Nunito Sans UI copy; pill buttons/inputs, 24px card radii, soft diffuse shadows (no hard offset shadows), and low-contrast hairlines. Draggable sticker badges for the three tools, and a sticky frosted-glass top bar with search, quota meter, Submit and Profile.
