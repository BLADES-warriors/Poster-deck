# Release PosterDeck for FREE — Step by Step

You need only 2 free accounts: **GitHub** (stores your code) and **Vercel** (puts it on the internet).
No credit card needed for this path. Total time: ~10 minutes.

> Your ready-made code bundle is **`posterdeck-release.zip`** in the workspace.
> It contains everything — no `node_modules`, no build folder, nothing extra to install first.

---

## PATH 1 — Vercel (fastest, free, recommended to start)

### Step 1: Download & unzip the code
1. Download `posterdeck-release.zip` from this workspace.
2. On your computer: right-click the zip → **Extract All** (Windows) / double-click (Mac).
3. You should see folders like `app`, `components`, `lib` and files like `package.json`, `Dockerfile`.
   ⚠️ Remember this **inside** folder — this is what you will upload.

### Step 2: Create a free GitHub account & repository
1. Go to [github.com](https://github.com) → **Sign up** (free) → verify your email.
2. Top-right **＋** menu → **New repository**.
3. Repository name: `posterdeck` → select **Public** → **Create repository**.

### Step 3: Upload the code to GitHub
1. On the new repo page, click the link **“uploading an existing file”**.
2. Open the extracted folder from Step 1, select **everything inside it**
   (all folders + all files), and drag them onto the GitHub page.
   - Tip: use Chrome/Edge — folder drag-and-drop works best there.
   - ⚠️ On the repo home page you must directly SEE `package.json`, `app/`, `components/`.
     If you see a folder named `posterdeck` containing everything, you uploaded one level too deep — delete and re-upload the *contents*.
3. Scroll down → **Commit changes**.

### Step 4: Connect Vercel (this puts you online)
1. Go to [vercel.com](https://vercel.com) → **Sign up** → **Continue with GitHub** (free Hobby/personal plan, $0).
2. Dashboard → **Add New… → Project**.
3. Find your `posterdeck` repository → **Import**.
4. Before deploying: click the **Project Name** and set it to `posterdeck` —
   your free address becomes `posterdeck.vercel.app` (if taken, add your name: `posterdeck-yourname.vercel.app`).
5. Leave everything else default (Framework: Next.js, Root Directory: `./`, no env vars needed).
6. Click **Deploy** and wait 1–2 minutes. ☕

### Step 5: You're live 🎉
1. Vercel shows **Visit** — click it. Your website is now public at your `*.vercel.app` address. Share that link anywhere!
2. Quick test: open the site → **Sign in → “One-click demo account”** → try the AI Studio (2 free posters/day) → submit an idea.

### Step 6: Updating the site later
- Change a file → upload the changed file to GitHub (same repo page) → Vercel **rebuilds automatically** in ~1 minute. No clicking needed.
- Or with Git installed: `git add . && git commit -m "update" && git push` — same result.

### ⚠️ The one free-tier limitation (plain words)
Vercel's free storage resets when the site restarts/redeploys. Practically:
- Browsing posters, tools, downloads, searching → **always works**.
- The demo account simply re-creates itself fresh when you tap the demo button.
- Ideas/accounts you created may disappear after a redeploy.
For a demo, portfolio piece, or launch announcement this is **completely fine**.
When you're ready for permanent user accounts, use Path 2 (still free) or move the database to Supabase/Neon Postgres (free tier) — `lib/store.ts` is the single swap point.

---

## PATH 2 — Oracle Cloud “Always Free” VPS (free forever + data never resets)

Best if you want accounts/ideas/quota counters to survive forever. More setup (~20 min), still ₹0.

1. Sign up at [cloud.oracle.com/free](https://cloud.oracle.com/free) (choose the nearest India region, e.g. Mumbai).
   Oracle may ask for a card **only to verify identity** — the Always Free tier itself charges nothing.
2. **Compute → Instances → Create instance**
   - Name: `posterdeck`
   - Image: Ubuntu
   - Shape: **Ampere (ARM) → Always Free: 4 OCPU / 24 GB RAM**
   - SSH key: generate/download the private key and **save it safely** (you can't download it again).
3. Open ports: instance → **Security List → Add Ingress Rule** for TCP **3000**, plus **80** and **443**.
4. Connect from your computer:
   ```bash
   ssh -i <path-to-downloaded-key> ubuntu@<instance-public-ip>
   ```
   (Windows: use PowerShell or Windows Terminal with the same command.)
5. Install Docker (one command):
   ```bash
   curl -fsSL https://get.docker.com | sudo sh
   sudo usermod -aG docker $USER   # then log out/in once (exit, ssh again)
   ```
6. Get the code onto the server — easiest: clone your GitHub repo from Path 1:
   ```bash
   sudo apt-get update && sudo apt-get install -y git unzip
   git clone https://github.com/<your-username>/posterdeck.git
   cd posterdeck
   ```
7. Launch (Compose file is already in the repo; data lives in a persistent volume):
   ```bash
   docker compose up -d --build
   curl http://localhost:3000/api/health    # {"status":"ok"} = success
   ```
8. Your site is now at `http://<instance-public-ip>:3000` — free, permanent, and the data volume survives restarts.
9. **Free HTTPS domain (optional, ~3 min):**
   - Create a free subdomain at [duckdns.org](https://www.duckdns.org), e.g. `posterdeck.duckdns.org`, pointing to your server IP.
   - Install Caddy and proxy to the app — Caddy gets you a free HTTPS certificate automatically:
     ```bash
     sudo apt-get install -y caddy
     echo 'posterdeck.duckdns.org {
       reverse_proxy localhost:3000
     }' | sudo tee /etc/caddy/Caddyfile
     sudo systemctl reload caddy
     ```
   - Visit `https://posterdeck.duckdns.org` 🎉

---

## Which path should YOU pick?
| | Path 1 · Vercel | Path 2 · Oracle VPS |
|---|---|---|
| Cost | Free | Free forever |
| Time | ~10 min | ~20–30 min |
| Skill needed | Clicking only | Copy-paste commands |
| User data persists | No (resets on redeploy) | Yes |
| Best for | Demo, portfolio, sharing link today | Real public launch |

**Suggestion:** Release with Path 1 today so your link exists; move to Path 2 (or the Postgres upgrade) whenever you're ready for permanent accounts. Going Path 1 → Path 2 later is easy because both start from the same GitHub repo.

## Troubleshooting
- **Vercel build failed?** Almost always a folder-level mistake: check the GitHub repo root shows `package.json` directly (see Step 3 warning).
- **`posterdeck.vercel.app` taken?** Use `posterdeck-<yourname>.vercel.app` — set it as Project Name before Deploy.
- **Site loads but sign-in data vanished?** That's the known free-tier reset (Path 1 caveat) — not a bug.
- **Oracle instance creation says “out of capacity”?** Retry another time/region — Always Free ARM capacity varies; keep trying, it's free.
