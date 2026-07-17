"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import ResultsChart from "@/components/ResultsChart";
import Background3D from "@/components/Background3D";
import type { EvaluationResult } from "@/lib/types";

interface EvaluationRecord { id: string; idea_text: string; created_at: string; result: EvaluationResult; }

export default function Dashboard() {
  const router = useRouter();
  const [records, setRecords] = useState<EvaluationRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = getSupabase();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { router.push("/auth"); return; }
      fetchEvaluations();
    });
  }, [router]);

  async function fetchEvaluations() {
    const supabase = getSupabase();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    try {
      const res = await fetch("/api/history", { headers: { Authorization: `Bearer ${session.access_token}` } });
      setRecords((await res.json()).evaluations || []);
    } catch { /* handled */ }
    setLoading(false);
  }

  return (
    <>
      <Background3D />
      <Navbar />
      <main className="flex-1 w-full max-w-4xl mx-auto px-6 py-12">
        <div className="animate-fade-in-up">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-400 to-magenta-400 animate-spin-slow flex items-center justify-center">
              <span className="w-2 h-2 rounded-full bg-[#08080e]" />
            </div>
            <h1 className="text-2xl font-serif tracking-tight text-gradient">History</h1>
          </div>
          <p className="text-muted font-mono text-sm mb-8">Your past startup evaluations</p>
        </div>

        {loading && (
          <div className="flex items-center gap-3 text-sm font-mono text-muted animate-fade-in-up">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            Loading evaluations…
          </div>
        )}

        {!loading && records.length === 0 && (
          <div className="glass-card p-8 text-center animate-fade-in-up">
            <p className="text-muted font-mono text-sm">
              No evaluations yet.{" "}
              <a href="/" className="text-cyan-400 hover:underline transition-colors">Evaluate your first idea</a>
            </p>
          </div>
        )}

        <div className="space-y-6">
          {records.map((rec, i) => (
            <div key={rec.id} className="glass-card p-6 hover-lift animate-fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <p className="font-mono text-sm text-foreground">
                    {rec.idea_text.slice(0, 120)}{rec.idea_text.length > 120 ? "…" : ""}
                  </p>
                  <p className="text-xs font-mono text-muted mt-1">
                    {new Date(rec.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                    {" · "}Overall: <span className="text-cyan-400">{rec.result.scores.overall_viability}</span>/10
                    {" · "}LLM: {rec.result.llm_provider_used}
                  </p>
                </div>
                <div className="flex gap-3 shrink-0 ml-4">
                  <a href={`/report/${rec.id}`}
                    className="text-xs font-mono text-cyan-400/60 hover:text-cyan-400 transition-colors uppercase tracking-wider border border-cyan-400/20 px-3 py-1.5 hover:border-cyan-400/40 rounded">
                    View →
                  </a>
                </div>
              </div>
              <ResultsChart result={rec.result} />
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
