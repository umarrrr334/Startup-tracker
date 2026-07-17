// @ts-expect-error - google-trends-api has no types
import trendsLib from "google-trends-api";
import { getRedis } from "./upstash";

const CACHE_TTL = 3600;

export function extractKeywords(idea: string): string[] {
  const stopwords = new Set([
    "a", "an", "the", "is", "it", "to", "for", "of", "in", "on",
    "and", "or", "with", "that", "this", "we", "i", "you", "they",
    "are", "was", "were", "be", "been", "being", "have", "has",
    "had", "do", "does", "did", "will", "would", "can", "could",
    "shall", "should", "may", "might", "about", "into", "over",
    "after", "before", "between", "under", "above", "up", "down",
    "out", "off", "just", "more", "most", "some", "any", "no",
    "not", "so", "if", "than", "then", "also", "very", "how",
    "what", "when", "where", "who", "which", "why",
  ]);
  const words = idea
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !stopwords.has(w));
  const freq: Record<string, number> = {};
  for (const w of words) freq[w] = (freq[w] || 0) + 1;
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([w]) => w);
}

async function cachedFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttl = CACHE_TTL
): Promise<T> {
  try {
    const redis = getRedis();
    const cached = await redis.get<T>(key);
    if (cached) return cached;
    const data = await fetcher();
    await redis.set(key, JSON.stringify(data), { ex: ttl });
    return data;
  } catch {
    return fetcher();
  }
}

export async function fetchNews(keywords: string[]) {
  const query = keywords.join(" OR ");
  const cacheKey = `news:${query}`;
  return cachedFetch(cacheKey, async () => {
    const apiKey = process.env.NEWSAPI_KEY;
    if (!apiKey) return [];
    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&pageSize=8&sortBy=relevancy&apiKey=${apiKey}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const json = await res.json();
    return (json.articles || []).map((a: any) => ({
      title: a.title || "",
      url: a.url || "",
      snippet: a.description || a.content || "",
      source: "news" as const,
      published_at: a.publishedAt || new Date().toISOString(),
    }));
  });
}

export async function fetchHNSignal(keywords: string[]) {
  const query = keywords.join(" ");
  const cacheKey = `hn:${query}`;
  return cachedFetch(cacheKey, async () => {
    const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&hitsPerPage=8&tags=story`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const json = await res.json();
    return (json.hits || []).map((h: any) => ({
      title: h.title || h.story_title || "",
      url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
      snippet: h.story_text || h.comment_text || h.title || "",
      source: "hackernews" as const,
      published_at: h.created_at || new Date().toISOString(),
    }));
  });
}

export async function fetchTrendData(keywords: string[]) {
  const query = keywords.join(",");
  const cacheKey = `trends:${query}`;
  return cachedFetch(cacheKey, async () => {
    try {
      const results = await trendsLib.interestOverTime(
        { keyword: keywords, startTime: new Date(Date.now() - 365 * 86400000) },
        { timeout: 8000 }
      );
      const parsed = JSON.parse(results);
      const timeline = parsed.default?.timelineData || [];
      return timeline.map((t: any) => ({
        time: new Date(t.time * 1000).toISOString().slice(0, 10),
        value: t.value?.[0] || 0,
      }));
    } catch {
      return [];
    }
  });
}

export async function fetchCompetitorSignal(keywords: string[]) {
  const query = keywords.join(" ");
  const cacheKey = `cse:${query}`;
  return cachedFetch(cacheKey, async () => {
    const apiKey = process.env.GOOGLE_CSE_KEY;
    const cx = process.env.GOOGLE_CSE_CX;
    if (!apiKey || !cx) return [];
    const url = `https://www.googleapis.com/customsearch/v1?q=${encodeURIComponent(query + " startup")}&cx=${cx}&key=${apiKey}&num=5`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const json = await res.json();
    return (json.items || []).map((i: any) => ({
      title: i.title || "",
      url: i.link || "",
      snippet: i.snippet || "",
      source: "web" as const,
      published_at: "",
    }));
  });
}
