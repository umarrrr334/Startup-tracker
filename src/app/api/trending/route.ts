import { NextRequest, NextResponse } from "next/server";
import { getRedis } from "@/lib/upstash";
import { fetchNews, fetchHNSignal } from "@/lib/sources";

export async function GET(req: NextRequest) {
  try {
    let redis;
    try {
      redis = getRedis();
    } catch {
      redis = null;
    }

    if (redis) {
      const cached = await redis.get("trending_startups");
      if (cached) {
        return NextResponse.json({ trending: cached, cached: true });
      }
    }

    const news = await fetchNews(["startup", "tech", "venture capital", "AI", "funding"]);
    const hn = await fetchHNSignal(["startup", "YC", "venture", "tech"]);

    const combined = [...news, ...hn]
      .sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime())
      .slice(0, 12);

    if (redis) {
      await redis.set("trending_startups", JSON.stringify(combined), { ex: 1800 });
    }

    return NextResponse.json({ trending: combined, cached: false });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
