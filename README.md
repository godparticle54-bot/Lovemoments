# 💗 LoveMoments — Real Public Version

**Every love story deserves a beautiful celebration.**

LoveMoments is a completely free public platform where anyone can create a
personalised birthday surprise website for their loved one — a countdown, an
interactive cake, a sealed love letter, a polaroid gallery, surprise balloons
and a final message — and share it with **one real link** that anyone can
open, no account needed.

- **Live link form:** `https://lovemoments.vercel.app/b/<8-char-code>`
  (your Vercel project name decides the exact domain — see Step 3)
- **Free forever:** no paid plans, no subscriptions, no payment gateways.
- **Stack:** React + Vite + TypeScript, Tailwind CSS, Framer Motion,
  Supabase (Auth + PostgreSQL + Storage). Free tiers only.

## What is inside

| Area | Details |
| --- | --- |
| Homepage (`/`) | Hero, How It Works, 4-theme gallery, feature showcase, example experiences, FAQ, footer |
| Auth (`/login`, `/register`, `/reset-password`) | Supabase Auth: free registration, login, logout, password reset |
| Dashboard (`/dashboard`) | Create / edit / duplicate / delete, drafts, preview, publish / unpublish, copy share link |
| Editor (`/edit/:id`) | Recipient & sender names, birthday + anniversary dates, welcome message, romantic letter, final message, up to 12 compressed photos with captions, up to 8 balloon messages, background music, 4 themes, autosave with visible status |
| Recipient (`/b/:code`) | Welcome → live countdown → interactive cake (tap candles / blow all out, confetti) → animated envelope + typewriter letter → polaroid gallery → poppable balloons → finale + replay. Music plays only when tapped — **never autoplays**. |
| Themes | Romantic Pink · Luxury Black & Gold · Cute Anime Love · Vintage Memory Scrapbook — switching keeps all content |
| Database | `supabase/schema.sql` — tables `profiles`, `birthday_projects`, `birthday_photos`, `birthday_messages`, Row Level Security, public `photos` bucket, abuse limits (12 photos / 8 messages) |

---

## Deploy — exact steps (about 20 minutes, $0)

### Step 1 — Create a free Supabase project

1. Go to [supabase.com](https://supabase.com) → **Start your project** → sign in (GitHub or email).
2. **New project** → name it `lovemoments` → set a database password (save it somewhere safe) → pick the region closest to you → **Create new project**. Wait ~2 minutes.
3. In the project, open **SQL Editor** → **New query** → paste the whole contents of [`supabase/schema.sql`](supabase/schema.sql) → **Run**. You should see “Success. No rows returned.”
   - This creates the 4 tables, RLS policies, the `get_public_project` function, the photo-count limits and the `photos` storage bucket.
4. Go to **Project Settings → API** and copy two values:
   - **Project URL** → this is `VITE_SUPABASE_URL`
   - **anon / public key** → this is `VITE_SUPABASE_ANON_KEY`
   - ⚠️ Use only the **anon public** key in the app. Never use the `service_role` key in frontend code.
5. Optional but recommended — confirm email sign-ups work: **Authentication → Providers → Email** is on by default. Leave “Confirm email” ON so accounts are verified.

### Step 2 — Put this code in a Git repository

```bash
cd lovemoments-public
git init
git add .
git commit -m "LoveMoments public version"
```

Create a free repository on [github.com](https://github.com/new) (name it
`lovemoments`) and push:

```bash
git remote add origin https://github.com/<your-username>/lovemoments.git
git branch -M main
git push -u origin main
```

### Step 3 — Deploy on Vercel (free tier)

1. Go to [vercel.com](https://vercel.com) → sign up / log in (GitHub is easiest).
2. **Add New → Project** → **Import** the `lovemoments` GitHub repository.
3. Framework preset should auto-detect **Vite**. Leave build settings as they are:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Open **Environment Variables** and add exactly these two:
   - `VITE_SUPABASE_URL` = your Supabase Project URL from Step 1.4
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon public key from Step 1.4
5. Click **Deploy**. After ~1 minute you get a live URL like
   `https://lovemoments.vercel.app` (Vercel picks the name; rename the project
   to `lovemoments` in **Settings → General** if you want that exact domain).
6. **Important:** after the first deploy, go to your Supabase project →
   **Authentication → URL Configuration** → set **Site URL** to your Vercel
   URL (e.g. `https://lovemoments.vercel.app`) and add it under
   **Redirect URLs**. This makes email confirmation and password-reset links
   return to your site.

### Step 4 — Test the whole flow

1. Open your Vercel URL → **Create Your Surprise** → register a free account → confirm the email.
2. Create a surprise, add a name, letter and a photo, pick a theme.
3. Press **Publish ♥** → **Copy link** → open it in a private/incognito window (or send it to a friend). It should open at `/b/<code>` with no login.
4. Press **Unpublish** → the same link now shows “This surprise isn't here”.
5. Publish again → the link works again.

**Acceptance checklist** (from the original spec): register ✓ · login ✓ ·
create ✓ · upload photos ✓ · write letter ✓ · switch themes ✓ · autosave ✓ ·
preview ✓ · publish ✓ · unique URL ✓ · recipient opens without registering ✓ ·
another user cannot edit someone else's project (RLS) ✓ · drafts are not public ✓ ·
mobile works ✓ · unpublishing blocks the link ✓.

---

## Run it locally

```bash
npm install
cp .env.example .env   # then fill in your Supabase URL + anon key
npm run dev            # → http://localhost:5173
npm run build          # production build check (must pass before deploying)
```

## Security notes

- Only the **anon public** key ships in the frontend. All real protection is
  enforced by Row Level Security in `supabase/schema.sql`: users can only
  manage their own projects, photos and messages; the public can only read
  **published** projects (and their photos/messages) by code.
- Photo uploads go to the `photos` bucket under the owner's own folder
  (`<user-id>/<project-id>/…`), are compressed in the browser first
  (max 1600px, JPEG), and are limited to 12 per project / 8 balloon messages.
- Unpublishing blocks a public link immediately. Treat a share link as
  shareable, not secret — anyone with the link can open it.
- Background music never autoplays; it starts only when the recipient taps
  the music button.

## Project layout

```
lovemoments-public/
├── index.html                  # Title + social sharing meta tags
├── vercel.json                 # SPA rewrite: every route serves index.html
├── .env.example                # VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY
├── supabase/
│   └── schema.sql              # Tables, RLS, storage bucket, RPC, limits
└── src/
    ├── main.tsx                # Entry point
    ├── App.tsx                 # Routes: / /login /register /reset-password
    │                           #   /dashboard /edit/:id /b/:code
    ├── index.css               # Tailwind + fonts + animations
    ├── lib/
    │   ├── supabase.ts         # Supabase client (env vars only)
    │   ├── auth.tsx            # AuthProvider: sign up / in / out / reset
    │   ├── router.ts           # Tiny pathname router + navigate()
    │   ├── types.ts            # Project / photo / message types
    │   ├── themes.ts           # The 4 themes and their visual identity
    │   └── utils.ts            # Public-code generator, image compression,
    │                           #   countdown formatter, clipboard helper
    └── components/
        ├── ui.tsx              # Floating hearts, confetti, shared styles
        ├── Home.tsx            # Homepage
        ├── AuthPages.tsx       # Login / register / reset password
        ├── Dashboard.tsx       # Project list, publish, copy link, delete
        ├── Editor.tsx          # Full birthday editor + autosave + photos
        └── Recipient.tsx       # The public /b/:code surprise experience
```
