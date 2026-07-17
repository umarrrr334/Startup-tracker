"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import ResultsChart from "@/components/ResultsChart";
import SourcePanel from "@/components/SourcePanel";
import PdfExport from "@/components/PdfExport";
import Background3D from "@/components/Background3D";
import type { EvaluationResult } from "@/lib/types";

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/evaluate/${id}/share`).then(r => r.json())
      .then(d => { if (d.evaluation) setResult(d.evaluation); else setError(d.error || "Not found"); })
      .catch(() => setError("Failed to load"))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <>
      <Background3D />
      <Navbar />
      <main className="flex-1 w-full max-w-3xl mx-auto px-6 py-12">
        {loading && (
          <div className="flex items-center gap-3 text-sm font-mono text-muted animate-fade-in-up">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            Loading report…
          </div>
        )}

        {error && <div className="border border-red-900/30 bg-red-950/10 p-4 font-mono text-sm text-red-400 animate-fade-in-up">{error}</div>}

        {result && (
          <div className="space-y-8 animate-fade-in-up">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-400 to-magenta-400 animate-spin-slow flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-[#08080e]" />
                </div>
                <h1 className="text-2xl font-serif tracking-tight text-gradient">Diligence Report</h1>
              </div>
              <p className="text-xs font-mono text-muted">
                {result.created_at ? new Date(result.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : ""}
                {" · "}LLM: {result.llm_provider_used}
              </p>
            </div>

            <div className="glass-card p-4">
              <h2 className="font-mono text-xs uppercase tracking-wider text-muted mb-2">Idea</h2>
              <p className="font-serif text-lg leading-relaxed">{result.idea_text}</p>
            </div>

            <ResultsChart result={result} />

            <div className="glass-card p-6 animate-slide-in">
              <h2 className="font-mono text-xs uppercase tracking-[3px] text-cyan-400/80 mb-3 flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-cyan-400" />Summary
              </h2>
              <p className="text-sm leading-relaxed">{result.summary}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border border-emerald-900/20 bg-emerald-950/10 p-4 hover-lift animate-fade-in-up stagger-1">
                <h3 className="font-mono text-xs uppercase tracking-wider text-emerald-500 mb-2 flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />Strengths
                </h3>
                <ul className="space-y-1">{result.strengths.map((s, i) => (
                  <li key={i} className="text-sm flex gap-2"><span className="text-emerald-500 shrink-0">+</span>{s}</li>
                ))}</ul>
              </div>
              <div className="border border-red-900/20 bg-red-950/10 p-4 hover-lift animate-fade-in-up stagger-2">
                <h3 className="font-mono text-xs uppercase tracking-wider text-red-400 mb-2 flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-red-400 animate-pulse" />Risks
                </h3>
                <ul className="space-y-1">{result.risks.map((r, i) => (
                  <li key={i} className="text-sm flex gap-2"><span className="text-red-400 shrink-0">-</span>{r}</li>
                ))}</ul>
              </div>
              <div className="border border-amber-900/20 bg-amber-950/10 p-4 hover-lift animate-fade-in-up stagger-3">
                <h3 className="font-mono text-xs uppercase tracking-wider text-amber-500 mb-2 flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-amber-500 animate-pulse" />Recommendations
                </h3>
                <ul className="space-y-1">{result.recommendations.map((r, i) => (
                  <li key={i} className="text-sm flex gap-2"><span className="text-amber-500 shrink-0">→</span>{r}</li>
                ))}</ul>
              </div>
            </div>

            <SourcePanel sources={result.sources_used} counts={result.sources_count} />

            <div className="border-t border-border/20 pt-4">
              <PdfExport result={result} />
            </div>
          </div>
        )}
      </main>
      <footer className="border-t border-border/20 py-8 text-center text-xs font-mono text-muted/40">
        Diligence · Shared evaluation report
      </footer>
    </>
  );
}
