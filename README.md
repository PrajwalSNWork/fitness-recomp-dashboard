# Recomp — Personal Fitness & Nutrition Dashboard

An interactive single-page app (React + Vite + Tailwind) for **body recomposition** with dumbbells + bodyweight at home.

## Features

- **Dashboard** — metrics, macro tracker, hydration
- **Nutrition** — flexible food log, macro targets, meal structure guide
- **AI Meal Logger (Phase 1)** — describe meals in plain language; Gemini parses macros via secure server proxy
- **AI Macro Coach (Phase 2)** — “What should I eat next?” suggestions to close protein/calorie gaps
- **Workout** — 6-day beginner plan with exercise illustrations, set tracking, rest timer
- **AI Workout Coach (Phase 3)** — progression suggestions based on completed sets
- **Progress** — weight log + recomp chart, education cards
- **AI Coach Chat (Phase 2)** — ask fitness & nutrition questions
- **Weekly AI Review (Phase 3)** — analyzes weight, protein, and workout snapshots
- **Settings** — enable/disable each AI feature (off by default), server status, privacy info

State is saved in `localStorage`. AI uses **Option B**: Gemini key on the server only (Vercel or local dev API).

## Quick start (local)

```bash
npm install
cp .env.example .env.local
# Edit .env.local — add your GEMINI_API_KEY (optional until you want to test AI)
npm run dev
```

This starts:
- **API server** on http://localhost:3001 (`/api/*`)
- **Vite frontend** on http://localhost:5173 (proxies `/api` to the dev server)

Open http://localhost:5173 → **Settings (gear icon)** → enable AI → use features on Nutrition, Workout, and Progress tabs.

### Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Frontend + local API (recommended) |
| `npm run dev:vite` | Frontend only (AI won't work) |
| `npm run dev:api` | API server only |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |

## Deploy to Vercel

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variable: `GEMINI_API_KEY` = your key
4. Deploy — all `/api/*` routes work automatically

Optional: `GEMINI_MODEL` (default: `gemini-2.0-flash`)

## AI architecture (Option B)

```
Browser → /api/* (Vercel or dev-api) → Google Gemini
                ↑
         GEMINI_API_KEY (server env only)
```

**API routes:** `parse-meal`, `macro-coach`, `chat`, `weekly-summary`, `workout-adapt`, `ai-status`

- Rate limit: 50 AI requests/day per IP
- AI is **disabled by default** — user opts in via Settings (per feature)
- AI prompts are sent to Gemini when enabled; food logs, weight, and workouts stay in the browser

## Export zip

Exclude `node_modules` and `dist`. Include `api/`, `server/`, `src/`, `public/`, config files, and `.env.example`.

After extract: `npm install` → add `.env.local` (or set Vercel env) → `npm run dev`.

> Educational tool only — not medical or dietary advice.
