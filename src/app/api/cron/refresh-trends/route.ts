import { NextRequest, NextResponse } from "next/server";
import { getRedis } from "@/lib/upstash";
import { fetchNews, fetchHNSignal } from "@/lib/sources";

export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const news = await fetchNews(["startup", "tech", "venture capital", "AI", "funding"]);
    const hn = await fetchHNSignal(["startup", "YC", "venture", "tech"]);

    const combined = [...news, ...hn]
      .sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime())
      .slice(0, 12);

    const redis = getRedis();
    await redis.set("trending_startups", JSON.stringify(combined), { ex: 3600 });

    return NextResponse.json({ ok: true, count: combined.length });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
