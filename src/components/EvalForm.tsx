"use client";

import { useState } from "react";
import EvalProgress from "./EvalProgress";
import type { EvaluationResult, EvalProgress as EvalProgressType } from "@/lib/types";
import ResultsChart from "./ResultsChart";
import SourcePanel from "./SourcePanel";
import SmartReport from "./SmartReport";

export default function EvalForm() {
  const [idea, setIdea] = useState("");
  const [progress, setProgress] = useState<EvalProgressType | null>(null);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState("");
  const [compareIdea, setCompareIdea] = useState("");
  const [compareResult, setCompareResult] = useState<EvaluationResult | null>(null);
  const [showCompare, setShowCompare] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (idea.trim().length < 10) return;
    setResult(null); setCompareResult(null); setError("");
    setProgress({ stage: "pulling", message: "Pulling live signal from news, HN, trends…" });
    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: idea.trim() }),
      });
      if (res.status === 429) {
        const data = await res.json();
        setError(`Rate limited. Try again in ${Math.ceil((data.reset - Date.now()) / 1000)}s.`);
        setProgress(null); return;
      }
      setProgress({ stage: "done", message: "Evaluation complete." });
      setResult((await res.json()).evaluation);
    } catch (err: any) {
      setProgress({ stage: "error", message: err.message });
      setError(err.message);
    }
  }

  async function handleCompare() {
    if (!compareIdea || compareIdea.trim().length < 10) return;
    setProgress({ stage: "retrieving", message: "Synthesizing comparison evaluation…" });
    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: compareIdea.trim() }),
      });
      setCompareResult((await res.json()).evaluation);
      setProgress(null);
    } catch (err: any) {
      setError(err.message); setProgress(null);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <label className="block text-xs font-mono text-muted mb-2 flex items-center gap-2">
            <span className="w-1 h-1 rounded-full bg-cyan-400 animate-pulse" />
            Describe your startup idea
          </label>
          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="e.g., A platform that uses AI to help indie game developers automate playtesting and bug detection..."
            className="w-full h-32 bg-[#101018] border border-border/50 rounded-none p-4 text-foreground font-mono text-sm focus:outline-none input-glow resize-none placeholder:text-muted/30 transition-all duration-300"
          />
          <div className="absolute bottom-3 right-3 text-[10px] font-mono text-muted/30">
            {idea.length}/500
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={idea.trim().length < 10 || progress?.stage === "pulling" || progress?.stage === "retrieving"}
            className="relative px-8 py-3 font-mono text-sm tracking-wider uppercase text-white overflow-hidden group pulse-ring disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300"
          >
            <span className="relative z-10 flex items-center gap-2">
              Evaluate
              <span className="text-xs opacity-60">→</span>
            </span>
          </button>
          <span className="text-xs font-mono text-muted/50">
            {idea.trim().length < 10
              ? "Need at least 10 characters"
              : `${idea.trim().length} chars`}
          </span>
        </div>
      </form>

      {progress && progress.stage !== "done" && <EvalProgress progress={progress} />}

      {error && (
        <div className="border border-red-900/30 bg-red-950/10 p-4 font-mono text-sm text-red-400 animate-fade-in-up">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-8 animate-fade-in-up">
          <ResultsChart result={result} />

          <div className="glass-card p-6 animate-slide-in">
            <h2 className="font-mono text-xs uppercase tracking-[3px] text-cyan-400/80 mb-3 flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-cyan-400" />
              Summary
            </h2>
            <p className="text-sm leading-relaxed">{result.summary}</p>
            <div className="mt-3 text-xs font-mono text-muted/50">
              LLM: <span className="text-cyan-400/80">{result.llm_provider_used}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-emerald-900/20 bg-emerald-950/10 p-4 hover-lift animate-fade-in-up stagger-1">
              <h3 className="font-mono text-xs uppercase tracking-wider text-emerald-500 mb-2 flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                Strengths
              </h3>
              <ul className="space-y-1">
                {result.strengths.map((s, i) => (
                  <li key={i} className="text-sm flex gap-2">
                    <span className="text-emerald-500 shrink-0">+</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div className="border border-red-900/20 bg-red-950/10 p-4 hover-lift animate-fade-in-up stagger-2">
              <h3 className="font-mono text-xs uppercase tracking-wider text-red-400 mb-2 flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-red-400 animate-pulse" />
                Risks
              </h3>
              <ul className="space-y-1">
                {result.risks.map((r, i) => (
                  <li key={i} className="text-sm flex gap-2">
                    <span className="text-red-400 shrink-0">-</span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
            <div className="border border-amber-900/20 bg-amber-950/10 p-4 hover-lift animate-fade-in-up stagger-3">
              <h3 className="font-mono text-xs uppercase tracking-wider text-amber-500 mb-2 flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-amber-500 animate-pulse" />
                Recommendations
              </h3>
              <ul className="space-y-1">
                {result.recommendations.map((r, i) => (
                  <li key={i} className="text-sm flex gap-2">
                    <span className="text-amber-500 shrink-0">→</span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <SourcePanel sources={result.sources_used} counts={result.sources_count} />

          <SmartReport result={result} />

          <div className="border-t border-border/20 pt-4 flex items-center gap-4">
            <button
              onClick={async () => { const { generatePdf } = await import("./PdfExport"); generatePdf(result); }}
              className="text-xs font-mono text-muted hover:text-cyan-400 transition-colors uppercase tracking-wider flex items-center gap-1 group"
            >
              <span className="group-hover:-translate-y-0.5 transition-transform">↓</span>
              Download PDF Report
            </button>
            {result.user_id && (
              <button
                onClick={async () => { navigator.clipboard.writeText(`${window.location.origin}/report/${result.id}`); }}
                className="text-xs font-mono text-muted hover:text-magenta-400 transition-colors uppercase tracking-wider"
              >
                ⎘ Copy share link
              </button>
            )}
          </div>

          <div className="glass-card p-6 space-y-4 animate-fade-in-up">
            <button onClick={() => setShowCompare(!showCompare)}
              className="w-full flex items-center justify-between font-mono text-xs uppercase tracking-[3px] text-muted hover:text-foreground transition-colors">
              <span>Compare with another idea</span>
              <span className="text-cyan-400/60">{showCompare ? "▲" : "▼"}</span>
            </button>
            {showCompare && (
              <div className="space-y-4 animate-fade-in-up">
                <textarea value={compareIdea} onChange={(e) => setCompareIdea(e.target.value)}
                  placeholder="Paste another idea to compare..."
                  className="w-full h-20 bg-[#101018] border border-border/50 p-3 text-foreground font-mono text-sm focus:outline-none input-glow resize-none placeholder:text-muted/30 transition-all duration-300"
                />
                <button onClick={handleCompare} disabled={compareIdea.trim().length < 10}
                  className="bg-transparent border border-cyan-400/30 text-cyan-400 px-6 py-2 font-mono text-xs uppercase tracking-wider hover:bg-cyan-400/10 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300">
                  Compare
                </button>
                {compareResult && <div className="animate-fade-in-up"><ResultsChart result={compareResult} /></div>}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
