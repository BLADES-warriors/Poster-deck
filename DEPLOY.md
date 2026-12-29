# Releasing PosterDeck 🚀

PosterDeck is a standard Next.js 14 app. It already builds for production
(`npm run build` ✅) and starts with `npm run start` on **port 3000**
(`$PORT` is respected). There are **no required env vars/secrets** today.

**One production caveat to know before you choose a host:**
accounts, submitted ideas and the AI daily-quota counters are stored in
`data/db.json` (see `lib/store.ts`). That file must live on **persistent
storage**. The options below are ordered from easiest to most solid.

---

## Option A — Docker anywhere (recommended quick release) ✅

A ready-to-use `Dockerfile` + `docker-compose.yml` are included, with a
persistent volume for `/app/data` and a `/api/health` health-check.

### Test the exact release bundle locally
```bash
docker build -t posterdeck .
docker run --rm -p 3000:3000 -v posterdeck-data:/app/data posterdeck
# open http://localhost:3000  →  health: http://localhost:3000/api/health
```

### 1) Railway / Render / Fly.io (no server to babysit)
1. Push this folder to a GitHub repo (commands in §"Versioning" below).
2. **Railway:** New Project → Deploy from GitHub repo → it auto-detects the
   `Dockerfile`. Add a **Volume** mounted at `/app/data`. Done — Railway gives you a public URL.
3. **Render:** New → Web Service → connect repo, Runtime = Docker. Add a
   **Persistent Disk** mounted at `/app/data`.
4. **Fly.io:** `fly launch` (uses the Dockerfile), then
   `fly volumes create posterdeck_data --region bom` (Mumbai) and mount it at `/app/data` in `fly.toml`.

### 2) Your own VPS with Docker Compose (cheapest at scale)
```bash
# on the server (Ubuntu/Debian):
git clone <your-repo-url> posterdeck && cd posterdeck
docker compose up -d --build
docker compose logs -f          # check it's listening on 3000
curl http://localhost:3000/api/health
```
Put HTTPS in front with Caddy (easiest — automatic certificates):
```bash
# install Caddy, then /etc/caddy/Caddyfile:
# posterdeck.yourdomain.com {
#   reverse_proxy localhost:3000
# }
systemctl reload caddy
```
…or Nginx + Certbot the usual way. Point your domain's DNS `A` record at the server IP first.

---

## Option B — Vercel (fastest demo/public link, one caveat)
1. Push to GitHub.
2. [vercel.com](https://vercel.com) → **Add New Project** → import the repo.
3. Framework preset: **Next.js** (auto-detected). No env vars needed. **Deploy.**
4. You get `posterdeck-xyz.vercel.app` in ~1 minute; add a custom domain in Settings → Domains.

⚠️ **Caveat:** Vercel's filesystem is ephemeral/read-only, so `data/db.json`
resets between deploys/restarts — user accounts, submitted ideas and AI
quota counters **won't persist** reliably. Perfect for a demo/launch
announcement; use Option A (or do the database migration below) for a real launch.

---

## Before a serious public launch — production checklist
1. **Move the store to a real database** (the only real TODO):
   replace `loadDB()/saveDB()` in `lib/store.ts` with Postgres
   (Supabase / Neon / Railway Postgres). Tables: `users`, `sessions`,
   `custom_ideas`, `generations(user_key, date, count)`. The API routes
   (`app/api/*`) already go through that layer, so nothing else changes.
   Then Vercel (Option B) becomes fully safe.
2. **Back up** the `/app/data` volume (or your Postgres) — it holds all accounts.
3. **Custom domain + HTTPS** (instructions above; Vercel/Railway/Render do this in Settings).
4. **Smoke-test after deploy:** home page, `/api/health`, Sign-in (demo button),
   generate 2 AI posters (3rd should block), submit an idea, open `/creator/<handle>`.
5. Optional later: object storage (S3/R2) for user-uploaded poster images,
   error monitoring (Sentry), analytics.

---

## Versioning / making a release
```bash
cd posterdeck
git init && git add . && git commit -m "PosterDeck v1.0.0"
git remote add origin <your-github-repo-url>
git push -u origin main
git tag v1.0.0 && git push origin v1.0.0
```
After that, every `git push` to the connected repo auto-deploys on
Vercel/Railway/Render. For Docker/VPS: `git pull && docker compose up -d --build`.

## Local production check (no Docker needed)
```bash
npm ci            # clean install from lockfile
npm run build     # must pass
npm run start     # http://localhost:3000  (PORT=8080 npm run start also works)
```
