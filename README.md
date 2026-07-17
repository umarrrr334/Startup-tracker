# Diligence — Real-Time RAG Startup Evaluator

A full-stack web app that evaluates startup ideas using live multi-source RAG (Retrieval-Augmented Generation). Pulls real-time signals from news, Hacker News, Google Trends, and web search — then synthesizes a structured diligence report via LLM.

**Designed for $0 running cost.** Every service used has a meaningful free tier that requires no credit card.

## Tech Stack

| Layer | Choice | Free Tier Limits |
|---|---|---|
| Framework | Next.js 16 (App Router, TypeScript) | Vercel Hobby — unlimited deploys |
| Styling | Tailwind CSS v4 | — |
| Charts | Recharts | — |
| Primary LLM | Groq API (`llama-3.3-70b-versatile`) | Free tier, 30 req/min, 1440 req/day — no card |
| Fallback LLM | Google Gemini (`gemini-2.0-flash`) | Free tier, 1500 req/day |
| Vector DB | Upstash Vector | 10k vectors, 500 queries/day — REST API, no server |
| Cache + Rate Limit | Upstash Redis | 100MB, 1000 commands/day |
| Auth + Database | Supabase | 500MB DB, 50k users, 5GB bandwidth |
| News | NewsAPI | 100 req/day |
| HN Community Signal | Algolia HN Search | Free, no key, no rate limit |
| Search Trends | google-trends-api | Free, no key |
| Web Signal | Google CSE | 100 queries/day |
| PDF Export | @react-pdf/renderer | Client-side, free |
| Hosting | Vercel (Hobby) | Free, zero-config |
| CI | GitHub Actions | Free for public repos |

## Setup

### Prerequisites

- Node.js 20+
- npm

### 1. Clone and install

```bash
git clone <repo-url>
cd diligence
npm install
```

### 2. Set up environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

**Required:**
- `GROQ_API_KEY` or `GEMINI_API_KEY` — at least one LLM provider
- `UPSTASH_VECTOR_REST_URL` + `UPSTASH_VECTOR_REST_TOKEN` — create a free vector index at [upstash.com](https://upstash.com)
- `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` — create a free Redis DB at [upstash.com](https://upstash.com)
- `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` + `SUPABASE_SERVICE_ROLE_KEY` — create a free project at [supabase.com](https://supabase.com)

**Optional (gracefully degrade if missing):**
- `NEWSAPI_KEY` — [newsapi.org](https://newsapi.org) (free: 100 req/day)
- `GOOGLE_CSE_KEY` + `GOOGLE_CSE_CX` — [Google Programmable Search](https://programmablesearchengine.google.com) (free: 100 queries/day)

### 3. Database setup

Run the migration in `supabase/migration.sql` in the Supabase SQL editor.

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API Routes

| Route | Method | Description |
|---|---|---|
| `/api/evaluate` | POST | Main evaluation pipeline (rate-limited) |
| `/api/trending` | GET | Cached trending startup topics |
| `/api/cron/refresh-trends` | GET | Vercel Cron: refresh trending cache |
| `/api/history` | GET | User's past evaluations (auth required) |
| `/api/evaluate/[id]/share` | GET | Public shareable evaluation |

## Architecture

```
User submits idea → POST /api/evaluate
  → extractKeywords (local NLP)
  → Promise.all (cached via Redis):
    ├─ NewsAPI        → live news signal
    ├─ HN Algolia     → tech community signal
    ├─ Google Trends  → search interest signal
    └─ Google CSE     → competitor/web signal
  → Upsert into Upstash Vector (per-request namespace)
  → Semantic retrieval (top-k chunks)
  → LLM synthesis (Groq → Gemini fallback)
  → Persist to Supabase
  → Return structured JSON
```

## Deployment

Deploy to Vercel:

```bash
npx vercel
```

Set all environment variables in the Vercel project dashboard.

The cron job (`/api/cron/refresh-trends`) runs automatically every 4 hours via `vercel.json`.

## Tests

```bash
npm test
```

CI runs on every push via GitHub Actions (`.github/workflows/ci.yml`).

## License

MIT
