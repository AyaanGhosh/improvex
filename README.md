# ImproveX 2.0 — Community App & Website Improvement Marketplace

ImproveX 2.0 connects everyday users, QA testers, idea contributors, and product engineering teams in a modern, futuristic marketplace for reporting bugs, publishing reviews, proposing feature requirements, voting on priorities, and awarding simulated demo recognition credits.

> **Disclaimer:** ImproveX is an independent community feedback platform and is not officially affiliated with, sponsored by, or endorsed by any listed brand or application.
> **Reward Credits Notice:** All USD-denominated reward credits in ImproveX 2.0 are simulated internal demo credits only (non-cash and non-withdrawable).
> **Security Disclosure Policy:** Do not perform unauthorized security testing or publish sensitive security vulnerabilities on public boards. Sensitive security issues must be reported privately through the relevant platform's official security channel.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), Motion for React (`motion/react`), Lucide React, React Router DOM
- **Backend:** Supabase (PostgreSQL, Auth, Storage, Row Level Security)

---

## Local Development Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and supply your Supabase project credentials from **Supabase Dashboard → Settings → API**:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

> **Security:** Never place your Supabase `service_role` secret key or database password inside `.env` or any frontend file.

### 3. Run Supabase SQL Migrations

Open **Supabase Dashboard → SQL Editor** and run both migrations in order:

1. `supabase/migrations/001_initial_schema.sql` — Tables, indexes, unique constraints, triggers, storage bucket (`bug-screenshots`), and Row Level Security policies.
2. `supabase/migrations/002_seed_platforms.sql` — Moderation queue table and 16 seeded platforms.

### 4. Configure Google Cloud OAuth (for "Continue with Google")

1. Open **Google Cloud Console → APIs & Services → Credentials** and create an **OAuth 2.0 Client ID** (Web application).
2. Under **Authorized redirect URIs**, add your Supabase auth callback URL:
   `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
3. Copy the Client ID and Client Secret into **Supabase Dashboard → Authentication → Providers → Google**.
4. In **Supabase Dashboard → Authentication → URL Configuration**, set your Site URL (e.g. `http://localhost:5173`) and add:
   - `http://localhost:5173/auth/callback`
   - `http://localhost:5173/reset-password`

### 5. Start the App

```bash
npm run dev
```

If `.env` is not configured yet, ImproveX 2.0 runs transparently in **Local Preview Mode** with a clear status banner, allowing you to explore the full UI and test preview personas (Contributor, Developer, Moderator) before connecting your live Supabase project.

---

## Scripts

- `npm run dev` — Start Vite development server
- `npm run typecheck` — Run TypeScript strict type checking (`tsc -b --noEmit`)
- `npm run lint` — Run ESLint
- `npm run build` — Build production bundle (`tsc -b && vite build`)
