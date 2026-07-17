"use client";

import { useState } from "react";
import type { SourceItem } from "@/lib/types";

const sourceLabels: Record<string, string> = {
  news: "NewsAPI", hackernews: "Hacker News (Algolia)", trends: "Google Trends", web: "Google CSE",
};
const sourceColors: Record<string, string> = {
  news: "border-blue-900/20 bg-blue-950/10",
  hackernews: "border-orange-900/20 bg-orange-950/10",
  trends: "border-emerald-900/20 bg-emerald-950/10",
  web: "border-purple-900/20 bg-purple-950/10",
};
const sourceAccents: Record<string, string> = {
  news: "text-blue-400", hackernews: "text-orange-400", trends: "text-emerald-400", web: "text-purple-400",
};

export default function SourcePanel({ sources, counts }: { sources: SourceItem[]; counts: Record<string, number> }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="glass-card animate-fade-in-up">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 font-mono text-xs uppercase tracking-wider text-muted hover:text-foreground transition-colors group">
        <span className="flex items-center gap-2">
          <span className={`w-1.5 h-1.5 rounded-full transition-colors ${open ? "bg-magenta-400" : "bg-muted"}`} />
          Source Transparency Panel ({sources.length} items)
        </span>
        <span className="text-cyan-400/60 group-hover:translate-y-0.5 transition-transform">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="border-t border-border/20 p-4 space-y-4 animate-fade-in-up">
          <div className="flex flex-wrap gap-3">
            {Object.entries(counts).map(([key, val]) => (
              <div key={key} className="border border-border/30 px-3 py-1.5 text-xs font-mono">
                <span className="text-muted">{sourceLabels[key] || key}:</span>{" "}
                <span className={sourceAccents[key] || "text-cyan-400"}>{val}</span>
              </div>
            ))}
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {sources.map((s, i) => (
              <div key={i} className={`border ${sourceColors[s.source] || "border-border/20"} p-3 text-xs animate-slide-in`}
                style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`${sourceAccents[s.source] || "text-muted"} text-[10px] uppercase font-mono tracking-wider`}>
                    {s.source}
                  </span>
                  <a href={s.url} target="_blank" rel="noopener noreferrer"
                    className="text-cyan-400/80 hover:underline truncate font-mono text-[11px]">
                    {s.title}
                  </a>
                </div>
                <p className="text-muted/60 font-serif text-xs leading-relaxed">{s.snippet.slice(0, 300)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
