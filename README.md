# ⚽ Soccer Fantasy — Fantasy Team Builder

A production-style fantasy soccer team builder: draft players from a 100-player database, drag-and-drop your starting XI across four formations, trade in a budget-limited transfer market, and track squad stats in real time.

Built to demonstrate a full-stack TypeScript app with authentication, real-time sync, drag-and-drop UX, and a component-driven design system.

**Live demo:** _add your Vercel URL here after deploying_

---

## ✨ Features

- **Authentication** — email/password + Google sign-in via Firebase Auth, protected routes, profile page
- **Drag-and-drop team builder** — `dnd-kit`-powered pitch and bench, 4 formations (4-3-3, 4-4-2, 3-5-2, 4-2-3-1)
- **Transfer market** — search, filter (position/club/nationality/rating/price), sort, buy/sell against a live budget
- **Squad rules engine** — max 15 players, max 3 per club, budget enforcement, position validation, live error panel
- **Real-time sync** — Firestore `onSnapshot` keeps your squad in sync across tabs/devices instantly
- **Statistics dashboard** — Recharts visualizations for position mix, squad value, ratings, and club representation
- **Extras** — favorite players, shareable team link, export team card as PNG, search history

## 🧱 Tech stack

| Layer | Tech |
|---|---|
| Framework | Next.js 15 (App Router), TypeScript |
| Styling | Tailwind CSS, custom design tokens |
| State | Redux Toolkit |
| Drag & drop | `@dnd-kit/core` |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Backend | Firebase Auth, Firestore, Storage |
| Deployment | Vercel (frontend) + Firebase (backend services) |

## 📂 Project structure

```
src/
  app/                # Next.js App Router pages (dashboard, team-builder, transfer-market, statistics, profile, login, signup)
  components/
    ui/                # Design-system primitives (button, card, dialog, select, tabs, ...)
    layout/            # AppShell, Sidebar, Navbar
    players/           # PlayerCard, PlayerFilters
    team/               # FormationPitch, BenchList, PlayerSlot (drag-and-drop)
    dashboard/          # StatCard
    charts/             # Recharts wrappers
  features/            # Redux Toolkit slices: auth, team, market, ui
  store/               # Redux store config + typed hooks + Provider
  hooks/               # useAuth, useTeamSync, usePlayers
  lib/                 # formations.ts, squadRules.ts, utils.ts (pure business logic)
  services/            # firebase.ts, authService.ts, teamService.ts, playerService.ts
  types/               # Shared TypeScript types
  data/                # Generated 100-player mock dataset
firebase/
  firestore.rules, storage.rules, seedPlayers.js
scripts/
  gen-players.js        # Regenerates the mock player dataset
```

## 🚀 Getting started

```bash
git clone <your-repo-url>
cd soccer-fantasy
npm install
cp .env.local.example .env.local   # fill in Firebase config (see below) — optional, see Demo mode
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo mode (no Firebase required)

If `.env.local` is missing or incomplete, the app automatically runs in **demo mode**: auth and team persistence fall back to `localStorage` so you can fully explore every feature (sign up, build a squad, trade players) without setting up a Firebase project. This is intentional — it means the repo is instantly explorable by anyone who clones it. Wire up real Firebase credentials any time to switch to production auth + real-time Firestore sync.

## 🔥 Firebase setup (for real auth + real-time sync)

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Authentication** → Email/Password and Google sign-in providers
3. Enable **Firestore Database** (start in production mode)
4. Enable **Storage**
5. Project Settings → General → add a Web App → copy the config into `.env.local`
6. Deploy security rules and indexes:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init   # select Firestore + Storage, point at firebase/firestore.rules etc. (already configured in firebase.json)
   firebase deploy --only firestore:rules,storage:rules
   ```
7. (Optional) Seed the `players` collection from the mock dataset instead of reading it client-side:
   ```bash
   npm install --save-dev firebase-admin
   GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json node firebase/seedPlayers.js
   ```

### Firestore collections

- `users` — user profile documents
- `teams` — one document per user, keyed by `uid` (squad, formation, budget, favorites)
- `players` — the player catalog (optional; the app reads a bundled copy by default)
- `transactions` — buy/sell history

## 🧪 Regenerating the player dataset

```bash
npm run generate:players
```

Rewrites `src/data/players.ts` with a fresh set of 100 procedurally generated players (rating-weighted pricing, realistic position distribution).

## ☁️ Deployment

### Frontend → Vercel

1. Push this repo to GitHub
2. Import the repo at [vercel.com/new](https://vercel.com/new)
3. Add the `NEXT_PUBLIC_FIREBASE_*` environment variables from `.env.local` in the Vercel project settings
4. Deploy — Vercel auto-detects Next.js, no config needed

### Backend → Firebase

Firestore/Storage rules and indexes live in `firebase/`. Deploy them with:

```bash
firebase deploy --only firestore:rules,storage:rules,firestore:indexes
```

## 🗺️ Roadmap ideas

- Head-to-head league play between multiple managers
- Live match-day scoring pulled from a real fixtures API
- Player comparison tool with radar charts
- Server-side rendering of public team-share pages (`/teams/[uid]`)

## 📄 License

MIT — build on this freely.
