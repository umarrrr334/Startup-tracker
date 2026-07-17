"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import ResultsChart from "@/components/ResultsChart";
import Background3D from "@/components/Background3D";
import type { EvaluationResult } from "@/lib/types";

function SideBySideSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="glass-card overflow-hidden">
      <div className="p-4 border-b border-border/20">
        <h3 className="font-mono text-xs uppercase tracking-[3px] text-gradient">{title}</h3>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

function ScoreBar({ label, scoreA, scoreB, colorA = "#06b6d4", colorB = "#d946ef" }: { label: string; scoreA: number; scoreB: number; colorA?: string; colorB?: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase text-muted">
        <span>{label}</span>
        <span className="flex gap-3">
          <span style={{ color: colorA }}>{scoreA}</span>
          <span style={{ color: colorB }}>{scoreB}</span>
        </span>
      </div>
      <div className="relative h-2 rounded-full overflow-hidden bg-white/5">
        <div className="absolute inset-0 flex">
          <div className="h-full rounded-l-full transition-all duration-1000" style={{ width: `${(scoreA / 10) * 100}%`, background: colorA }} />
        </div>
        <div className="absolute inset-0 flex justify-end">
          <div className="h-full rounded-r-full transition-all duration-1000" style={{ width: `${(scoreB / 10) * 100}%`, background: colorB, opacity: 0.7 }} />
        </div>
      </div>
    </div>
  );
}

function CompareList({ itemsA, itemsB, labelA, labelB }: { itemsA: string[]; itemsB: string[]; labelA: string; labelB: string }) {
  const max = Math.max(itemsA.length, itemsB.length);
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <div className="font-mono text-[10px] uppercase text-cyan-400/60 mb-2">{labelA}</div>
        <ul className="space-y-1">
          {itemsA.map((s, i) => (
            <li key={i} className="text-[11px] flex gap-1.5"><span className="text-cyan-400 shrink-0">→</span>{s}</li>
          ))}
        </ul>
      </div>
      <div>
        <div className="font-mono text-[10px] uppercase text-magenta-400/60 mb-2">{labelB}</div>
        <ul className="space-y-1">
          {itemsB.map((s, i) => (
            <li key={i} className="text-[11px] flex gap-1.5"><span className="text-magenta-400 shrink-0">→</span>{s}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function SWOTCompare({ resultA, resultB }: { resultA: EvaluationResult; resultB: EvaluationResult }) {
  if (!resultA.swot && !resultB.swot) return null;
  const quadrants = ["strengths", "weaknesses", "opportunities", "threats"] as const;
  const labels = ["Strengths", "Weaknesses", "Opportunities", "Threats"];
  const colors = ["text-emerald-500", "text-red-400", "text-blue-400", "text-amber-500"];
  return (
    <SideBySideSection title="SWOT Analysis">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {quadrants.map((q, i) => (
          <div key={q} className="border border-border/20 p-3">
            <h4 className={`font-mono text-[10px] uppercase tracking-wider ${colors[i]} mb-2`}>{labels[i]}</h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="font-mono text-[9px] uppercase text-cyan-400/60 mb-1">Idea A</div>
                <ul className="space-y-0.5">
                  {(resultA.swot?.[q] || []).map((s: string, j: number) => (
                    <li key={j} className="text-[10px] text-muted">{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-mono text-[9px] uppercase text-magenta-400/60 mb-1">Idea B</div>
                <ul className="space-y-0.5">
                  {(resultB.swot?.[q] || []).map((s: string, j: number) => (
                    <li key={j} className="text-[10px] text-muted">{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </SideBySideSection>
  );
}

function CompetitorCompare({ resultA, resultB }: { resultA: EvaluationResult; resultB: EvaluationResult }) {
  if (!resultA.competitor_analysis?.length && !resultB.competitor_analysis?.length) return null;
  return (
    <SideBySideSection title="Competitor Landscape">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="font-mono text-[10px] uppercase text-cyan-400/60 mb-2">Idea A</div>
          {resultA.competitor_analysis?.length ? resultA.competitor_analysis.map((c, i) => (
            <div key={i} className="border border-border/20 p-2 mb-2 text-[10px]">
              <span className="text-foreground font-bold">{c.name}</span>
              <span className={`ml-2 text-[9px] ${c.threat_level === "high" ? "text-red-400" : c.threat_level === "medium" ? "text-amber-400" : "text-emerald-400"}`}>{c.threat_level}</span>
              <p className="text-muted">{c.description}</p>
            </div>
          )) : <p className="text-[10px] text-muted">No data</p>}
        </div>
        <div>
          <div className="font-mono text-[10px] uppercase text-magenta-400/60 mb-2">Idea B</div>
          {resultB.competitor_analysis?.length ? resultB.competitor_analysis.map((c, i) => (
            <div key={i} className="border border-border/20 p-2 mb-2 text-[10px]">
              <span className="text-foreground font-bold">{c.name}</span>
              <span className={`ml-2 text-[9px] ${c.threat_level === "high" ? "text-red-400" : c.threat_level === "medium" ? "text-amber-400" : "text-emerald-400"}`}>{c.threat_level}</span>
              <p className="text-muted">{c.description}</p>
            </div>
          )) : <p className="text-[10px] text-muted">No data</p>}
        </div>
      </div>
    </SideBySideSection>
  );
}

export default function ComparePage() {
  const [ideaA, setIdeaA] = useState("");
  const [ideaB, setIdeaB] = useState("");
  const [resultA, setResultA] = useState<EvaluationResult | null>(null);
  const [resultB, setResultB] = useState<EvaluationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCompare() {
    if (ideaA.trim().length < 10 || ideaB.trim().length < 10) return;
    setLoading(true); setError("");
    try {
      const [resA, resB] = await Promise.all([
        fetch("/api/evaluate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idea: ideaA.trim() }) }),
        fetch("/api/evaluate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idea: ideaB.trim() }) }),
      ]);
      const [dataA, dataB] = await Promise.all([resA.json(), resB.json()]);
      setResultA(dataA.evaluation); setResultB(dataB.evaluation);
    } catch (err: any) { setError(err.message); }
    setLoading(false);
  }

  return (
    <>
      <Background3D />
      <Navbar />
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-12">
        <div className="animate-fade-in-up">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-400 to-magenta-400 animate-spin-slow flex items-center justify-center">
              <span className="w-2 h-2 rounded-full bg-[#08080e]" />
            </div>
            <h1 className="text-2xl font-serif tracking-tight text-gradient">Compare Ideas</h1>
          </div>
          <p className="text-muted font-mono text-sm mb-8">Evaluate two startup ideas side by side</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 animate-fade-in-up stagger-1">
          <div>
            <label className="block text-xs font-mono text-cyan-400/80 mb-2">Idea A</label>
            <textarea value={ideaA} onChange={(e) => setIdeaA(e.target.value)}
              placeholder="First startup idea..."
              className="w-full h-28 bg-[#101018] border border-border/50 p-3 text-foreground font-mono text-sm focus:outline-none input-glow resize-none placeholder:text-muted/30 transition-all duration-300"
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-magenta-400/80 mb-2">Idea B</label>
            <textarea value={ideaB} onChange={(e) => setIdeaB(e.target.value)}
              placeholder="Second startup idea..."
              className="w-full h-28 bg-[#101018] border border-border/50 p-3 text-foreground font-mono text-sm focus:outline-none input-glow resize-none placeholder:text-muted/30 transition-all duration-300"
            />
          </div>
        </div>

        <button onClick={handleCompare}
          disabled={ideaA.trim().length < 10 || ideaB.trim().length < 10 || loading}
          className="relative px-8 py-3 font-mono text-sm tracking-wider uppercase text-white overflow-hidden group pulse-ring disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 mb-8 animate-fade-in-up stagger-2">
          <span className="relative z-10 flex items-center gap-2">
            {loading ? <><span className="w-2 h-2 rounded-full bg-white animate-ping" /> Evaluating…</> : "Compare"}
          </span>
        </button>

        {error && <div className="border border-red-900/30 bg-red-950/10 p-4 font-mono text-sm text-red-400 mb-8 animate-fade-in-up">{error}</div>}

        {resultA && resultB && (
          <div className="space-y-8 animate-fade-in-up">
            {/* Score comparison */}
            <SideBySideSection title="Score Comparison">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ResultsChart result={resultA} />
                <ResultsChart result={resultB} />
              </div>
              <div className="mt-6 pt-6 border-t border-border/20 space-y-2">
                {Object.keys(resultA.scores).map((key) => (
                  <ScoreBar key={key} label={key.replace(/_/g, " ")} scoreA={resultA.scores[key as keyof typeof resultA.scores]} scoreB={resultB.scores[key as keyof typeof resultB.scores]} />
                ))}
              </div>
            </SideBySideSection>

            {/* Summary comparison */}
            <SideBySideSection title="Summary">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="font-mono text-[10px] uppercase text-cyan-400/60 mb-2">Idea A</div>
                  <p className="text-xs leading-relaxed text-muted">{resultA.summary}</p>
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-magenta-400/60 mb-2">Idea B</div>
                  <p className="text-xs leading-relaxed text-muted">{resultB.summary}</p>
                </div>
              </div>
            </SideBySideSection>

            {/* Strengths, Risks, Recommendations */}
            <SideBySideSection title="Strengths, Risks & Recommendations">
              <div className="space-y-4">
                <div>
                  <h4 className="font-mono text-[10px] uppercase text-emerald-500 mb-2">Strengths</h4>
                  <CompareList itemsA={resultA.strengths} itemsB={resultB.strengths} labelA="Idea A" labelB="Idea B" />
                </div>
                <div>
                  <h4 className="font-mono text-[10px] uppercase text-red-400 mb-2">Risks</h4>
                  <CompareList itemsA={resultA.risks} itemsB={resultB.risks} labelA="Idea A" labelB="Idea B" />
                </div>
                <div>
                  <h4 className="font-mono text-[10px] uppercase text-amber-500 mb-2">Recommendations</h4>
                  <CompareList itemsA={resultA.recommendations} itemsB={resultB.recommendations} labelA="Idea A" labelB="Idea B" />
                </div>
              </div>
            </SideBySideSection>

            {/* SWOT */}
            <SWOTCompare resultA={resultA} resultB={resultB} />

            {/* Competitors */}
            <CompetitorCompare resultA={resultA} resultB={resultB} />

            {/* Risk Breakdown */}
            <SideBySideSection title="Risk Breakdown">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="font-mono text-[10px] uppercase text-cyan-400/60 mb-2">Idea A</div>
                  {resultA.risk_breakdown?.length ? resultA.risk_breakdown.map((r, i) => (
                    <div key={i} className="border border-border/20 p-2 mb-2 text-[10px]">
                      <div className="flex items-center gap-1 mb-0.5">
                        <span className="text-cyan-400/80">{r.category}</span>
                        <span className={`text-[8px] px-1 ${r.severity === "critical" ? "text-red-300" : r.severity === "high" ? "text-red-400" : r.severity === "medium" ? "text-amber-400" : "text-emerald-400"}`}>{r.severity}</span>
                      </div>
                      <p className="text-muted">{r.risk}</p>
                    </div>
                  )) : <p className="text-[10px] text-muted">No data</p>}
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-magenta-400/60 mb-2">Idea B</div>
                  {resultB.risk_breakdown?.length ? resultB.risk_breakdown.map((r, i) => (
                    <div key={i} className="border border-border/20 p-2 mb-2 text-[10px]">
                      <div className="flex items-center gap-1 mb-0.5">
                        <span className="text-magenta-400/80">{r.category}</span>
                        <span className={`text-[8px] px-1 ${r.severity === "critical" ? "text-red-300" : r.severity === "high" ? "text-red-400" : r.severity === "medium" ? "text-amber-400" : "text-emerald-400"}`}>{r.severity}</span>
                      </div>
                      <p className="text-muted">{r.risk}</p>
                    </div>
                  )) : <p className="text-[10px] text-muted">No data</p>}
                </div>
              </div>
            </SideBySideSection>

            {/* Market Analysis */}
            <SideBySideSection title="Market Analysis">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="font-mono text-[10px] uppercase text-cyan-400/60 mb-2">Idea A</div>
                  {resultA.market_analysis ? (
                    <div className="space-y-2 text-[10px]">
                      <div><span className="text-muted">TAM: </span>{resultA.market_analysis.tam}</div>
                      <div><span className="text-muted">SAM: </span>{resultA.market_analysis.sam}</div>
                      <div><span className="text-muted">SOM: </span>{resultA.market_analysis.som}</div>
                      <div><span className="text-muted">Growth: </span>{resultA.market_analysis.growth_rate}</div>
                      <div><span className="text-muted">Stage: </span><span className="capitalize">{resultA.market_analysis.market_stage}</span></div>
                    </div>
                  ) : <p className="text-[10px] text-muted">No data</p>}
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-magenta-400/60 mb-2">Idea B</div>
                  {resultB.market_analysis ? (
                    <div className="space-y-2 text-[10px]">
                      <div><span className="text-muted">TAM: </span>{resultB.market_analysis.tam}</div>
                      <div><span className="text-muted">SAM: </span>{resultB.market_analysis.sam}</div>
                      <div><span className="text-muted">SOM: </span>{resultB.market_analysis.som}</div>
                      <div><span className="text-muted">Growth: </span>{resultB.market_analysis.growth_rate}</div>
                      <div><span className="text-muted">Stage: </span><span className="capitalize">{resultB.market_analysis.market_stage}</span></div>
                    </div>
                  ) : <p className="text-[10px] text-muted">No data</p>}
                </div>
              </div>
            </SideBySideSection>

            {/* Priority Recommendations */}
            <SideBySideSection title="Priority Recommendations">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="font-mono text-[10px] uppercase text-cyan-400/60 mb-2">Idea A</div>
                  {resultA.priority_recommendations?.length ? resultA.priority_recommendations.map((r, i) => (
                    <div key={i} className="border border-border/20 p-2 mb-2 text-[10px]">
                      <div className="flex items-center gap-1 mb-0.5">
                        <span className={`text-[8px] px-1 ${r.priority === "high" ? "text-red-400" : r.priority === "medium" ? "text-amber-400" : "text-emerald-400"}`}>{r.priority}</span>
                        <span className="text-muted">· {r.timeframe}</span>
                      </div>
                      <p className="text-muted">{r.recommendation}</p>
                    </div>
                  )) : <p className="text-[10px] text-muted">No data</p>}
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-magenta-400/60 mb-2">Idea B</div>
                  {resultB.priority_recommendations?.length ? resultB.priority_recommendations.map((r, i) => (
                    <div key={i} className="border border-border/20 p-2 mb-2 text-[10px]">
                      <div className="flex items-center gap-1 mb-0.5">
                        <span className={`text-[8px] px-1 ${r.priority === "high" ? "text-red-400" : r.priority === "medium" ? "text-amber-400" : "text-emerald-400"}`}>{r.priority}</span>
                        <span className="text-muted">· {r.timeframe}</span>
                      </div>
                      <p className="text-muted">{r.recommendation}</p>
                    </div>
                  )) : <p className="text-[10px] text-muted">No data</p>}
                </div>
              </div>
            </SideBySideSection>

            {/* Feature Roadmap */}
            <SideBySideSection title="Feature Roadmap">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="font-mono text-[10px] uppercase text-cyan-400/60 mb-2">Idea A</div>
                  {resultA.feature_roadmap?.length ? resultA.feature_roadmap.map((f, i) => (
                    <div key={i} className="flex items-center gap-2 border border-border/20 p-2 mb-1 text-[10px]">
                      <span className={`text-[8px] px-1 ${f.priority === "P0" ? "text-red-400" : f.priority === "P1" ? "text-amber-400" : "text-emerald-400"}`}>{f.priority}</span>
                      <span className="text-muted flex-1">{f.feature}</span>
                    </div>
                  )) : <p className="text-[10px] text-muted">No data</p>}
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-magenta-400/60 mb-2">Idea B</div>
                  {resultB.feature_roadmap?.length ? resultB.feature_roadmap.map((f, i) => (
                    <div key={i} className="flex items-center gap-2 border border-border/20 p-2 mb-1 text-[10px]">
                      <span className={`text-[8px] px-1 ${f.priority === "P0" ? "text-red-400" : f.priority === "P1" ? "text-amber-400" : "text-emerald-400"}`}>{f.priority}</span>
                      <span className="text-muted flex-1">{f.feature}</span>
                    </div>
                  )) : <p className="text-[10px] text-muted">No data</p>}
                </div>
              </div>
            </SideBySideSection>

            {/* Team Requirements */}
            <SideBySideSection title="Team Requirements">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="font-mono text-[10px] uppercase text-cyan-400/60 mb-2">Idea A</div>
                  {resultA.team_requirements?.length ? resultA.team_requirements.map((t, i) => (
                    <div key={i} className="border border-border/20 p-2 mb-1 text-[10px]">
                      <span className="text-foreground font-bold">{t.role}</span>
                      <span className="text-cyan-400/80 ml-1">x{t.count}</span>
                      {t.critical && <span className="text-red-400 ml-1">· critical</span>}
                      <p className="text-muted">{t.notes}</p>
                    </div>
                  )) : <p className="text-[10px] text-muted">No data</p>}
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-magenta-400/60 mb-2">Idea B</div>
                  {resultB.team_requirements?.length ? resultB.team_requirements.map((t, i) => (
                    <div key={i} className="border border-border/20 p-2 mb-1 text-[10px]">
                      <span className="text-foreground font-bold">{t.role}</span>
                      <span className="text-magenta-400/80 ml-1">x{t.count}</span>
                      {t.critical && <span className="text-red-400 ml-1">· critical</span>}
                      <p className="text-muted">{t.notes}</p>
                    </div>
                  )) : <p className="text-[10px] text-muted">No data</p>}
                </div>
              </div>
            </SideBySideSection>

            {/* Monetization, GTM, IP */}
            <SideBySideSection title="Monetization & Strategy">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="font-mono text-[10px] uppercase text-cyan-400/60 mb-2">Idea A</div>
                  <div className="space-y-2 text-[10px]">
                    {resultA.monetization_models?.length ? <div><span className="text-emerald-400">Revenue: </span>{resultA.monetization_models.join(", ")}</div> : null}
                    {resultA.go_to_market_strategy ? <div><span className="text-amber-400">GTM: </span>{resultA.go_to_market_strategy}</div> : null}
                    {resultA.ip_potential ? <div><span className="text-cyan-400">IP: </span>{resultA.ip_potential}</div> : null}
                    {resultA.user_personas?.length ? <div><span className="text-magenta-400">Personas: </span>{resultA.user_personas.join(", ")}</div> : null}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-magenta-400/60 mb-2">Idea B</div>
                  <div className="space-y-2 text-[10px]">
                    {resultB.monetization_models?.length ? <div><span className="text-emerald-400">Revenue: </span>{resultB.monetization_models.join(", ")}</div> : null}
                    {resultB.go_to_market_strategy ? <div><span className="text-amber-400">GTM: </span>{resultB.go_to_market_strategy}</div> : null}
                    {resultB.ip_potential ? <div><span className="text-cyan-400">IP: </span>{resultB.ip_potential}</div> : null}
                    {resultB.user_personas?.length ? <div><span className="text-magenta-400">Personas: </span>{resultB.user_personas.join(", ")}</div> : null}
                  </div>
                </div>
              </div>
            </SideBySideSection>

            <div className="text-center font-mono text-[10px] text-muted/50 pt-4 pb-8">
              LLM: {resultA.llm_provider_used} · {resultA.sources_used.length} sources vs {resultB.sources_used.length} sources
            </div>
          </div>
        )}
      </main>
    </>
  );
}
