"use client";

import type { EvalProgress as EvalProgressType } from "@/lib/types";

const stageLabels: Record<string, string> = {
  pulling: "Pulling live signal…",
  retrieving: "Retrieving relevant context…",
  synthesizing: "Synthesizing evaluation…",
};

export default function EvalProgress({ progress }: { progress: EvalProgressType }) {
  return (
    <div className="border border-cyan-400/20 bg-cyan-950/10 p-4 flex items-center gap-3 animate-fade-in-up">
      <span className="relative flex items-center justify-center w-6 h-6 shrink-0">
        <span className="absolute w-6 h-6 rounded-full bg-cyan-400/20 animate-ping" />
        <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-cyan-400 to-magenta-400" />
      </span>
      <div className="flex-1">
        <span className="font-mono text-xs text-cyan-400/80 tracking-wider uppercase">
          {stageLabels[progress.stage] || progress.message}
        </span>
        <span className="inline-flex ml-2">
          {[0, 0.15, 0.3].map((d, i) => (
            <span key={i} className="w-1 h-1 bg-cyan-400/60 rounded-full mx-0.5 animate-bounce" style={{ animationDelay: `${d}s` }} />
          ))}
        </span>
      </div>
    </div>
  );
}
