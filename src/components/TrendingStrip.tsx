"use client";

import { useEffect, useState } from "react";
import type { TrendingItem } from "@/lib/types";

export default function TrendingStrip() {
  const [items, setItems] = useState<TrendingItem[]>([]);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    fetch("/api/trending").then(r => r.json()).then(d => setItems(d.trending || [])).catch(() => {});
  }, []);

  if (items.length === 0) return null;

  const renderItem = (item: TrendingItem, key: string | number) => (
    <a key={key} href={item.url} target="_blank" rel="noopener noreferrer"
      className="text-xs font-mono text-muted hover:text-cyan-400 transition-colors whitespace-nowrap group">
      <span className="text-magenta-400 mr-1 inline-block group-hover:animate-pulse">◆</span>
      {item.title.slice(0, 60)}
      <span className="text-cyan-400/50 ml-1.5 text-[10px] uppercase border border-white/5 px-1.5 py-0.5 rounded">
        {item.source}
      </span>
    </a>
  );

  return (
    <div className="border-y border-border/20 py-3 overflow-hidden bg-[#08080e]/50 relative"
      onMouseEnter={() => setIsPaused(true)} onMouseLeave={() => setIsPaused(false)}>
      <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-[#08080e] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-[#08080e] to-transparent z-10 pointer-events-none" />
      <div className="flex gap-8" style={{ animation: `scroll ${isPaused ? "120s" : "40s"} linear infinite` }}>
        <div className="flex gap-8 shrink-0">{items.map((item, i) => renderItem(item, i))}</div>
        <div className="flex gap-8 shrink-0">{items.map((item, i) => renderItem(item, `dup-${i}`))}</div>
      </div>
    </div>
  );
}
