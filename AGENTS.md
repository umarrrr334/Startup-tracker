<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Diligence - Real-Time RAG Startup Evaluator

## Project structure
```
src/
  app/                    # Next.js App Router pages & API routes
    api/
      evaluate/route.ts   # POST - main RAG evaluation pipeline (rate-limited)
      trending/route.ts   # GET - cached trending startup topics
      cron/refresh-trends/route.ts # GET - Vercel Cron trigger
      history/route.ts    # GET - user's past evaluations (auth required)
      evaluate/[id]/share/route.ts # GET - public shareable report
      auth/callback/route.ts # GET - Supabase auth callback
    auth/page.tsx         # Sign in / sign up page
    dashboard/page.tsx    # History dashboard
    report/[id]/page.tsx  # Public shareable report page
    compare/page.tsx      # Side-by-side comparison
  components/
    Navbar.tsx, EvalForm.tsx, EvalProgress.tsx, ResultsChart.tsx,
    SourcePanel.tsx, PdfExport.tsx, TrendingStrip.tsx
  lib/
    types.ts, supabase.ts, upstash.ts, ai.ts, ratelimit.ts,
    sources.ts, evaluate.ts
```

## Key patterns
- All Supabase/Upstash clients use lazy singletons (getSupabase(), getRedis(), etc.)
- Live sources gracefully degrade if their API keys are missing
- Rate limiting via Upstash Ratelimit (5 requests per 60s window)
- LLM: Groq primary (llama-3.3-70b), Gemini fallback (gemini-2.0-flash)
- Vector search: Upstash Vector with per-request namespacing
- Cache: Upstash Redis with 1hr TTL for live source responses

## Build commands
- `npm run dev` - development server
- `npm run build` - production build
- `npm test` - Vitest
- `npm run lint` - ESLint

## Env vars required for build
None (lazy init handles missing vars). For runtime: GROQ_API_KEY or GEMINI_API_KEY, UPSTASH_*, SUPABASE_*, optional: NEWSAPI_KEY, GOOGLE_CSE_*.
