"use client";

import { useState } from "react";
import type { EvaluationResult } from "@/lib/types";

function SeverityBadge({ severity }: { severity: string }) {
  const colors: Record<string, string> = {
    low: "bg-emerald-900/30 text-emerald-400 border-emerald-800/30",
    medium: "bg-amber-900/30 text-amber-400 border-amber-800/30",
    high: "bg-red-900/30 text-red-400 border-red-800/30",
    critical: "bg-red-950/40 text-red-300 border-red-800/50",
  };
  return <span className={`text-[9px] font-mono px-1.5 py-0.5 border rounded ${colors[severity] || colors.low}`}>{severity}</span>;
}

function PriorityBadge({ priority }: { priority: string }) {
  const colors: Record<string, string> = {
    high: "bg-red-900/30 text-red-400",
    medium: "bg-amber-900/30 text-amber-400",
    low: "bg-emerald-900/30 text-emerald-400",
    "P0": "bg-red-900/30 text-red-400",
    "P1": "bg-amber-900/30 text-amber-400",
    "P2": "bg-emerald-900/30 text-emerald-400",
  };
  return <span className={`text-[9px] font-mono px-1.5 py-0.5 border rounded border-white/10 ${colors[priority] || colors.low}`}>{priority}</span>;
}

export default function SmartReport({ result }: { result: EvaluationResult }) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  const toggle = (key: string) => setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));

  const Section = ({ title, id, icon, children, defaultOpen = false }: { title: string; id: string; icon: string; children: React.ReactNode; defaultOpen?: boolean }) => {
    const isOpen = expandedSections[id] !== undefined ? expandedSections[id] : defaultOpen;
    return (
      <div className="glass-card overflow-hidden">
        <button onClick={() => toggle(id)}
          className="w-full flex items-center justify-between p-4 font-mono text-xs uppercase tracking-[2px] text-muted hover:text-foreground transition-colors">
          <span className="flex items-center gap-2">
            <span className="text-base">{icon}</span>
            {title}
          </span>
          <span className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}>▼</span>
        </button>
        {isOpen && <div className="border-t border-border/20 p-4 space-y-3 animate-fade-in-up">{children}</div>}
      </div>
    );
  };

  return (
    <div className="space-y-4 mt-8">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-cyan-400 to-magenta-400 animate-spin-slow flex items-center justify-center">
          <span className="w-2 h-2 rounded-full bg-[#08080e]" />
        </div>
        <h2 className="font-mono text-xs uppercase tracking-[3px] text-gradient">
          Smart Report — Deep Analysis
        </h2>
      </div>

      {/* SWOT Analysis */}
      <Section title="SWOT Analysis" id="swot" icon="📊" defaultOpen={true}>
        {result.swot ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="border border-emerald-900/20 bg-emerald-950/10 p-3">
              <h4 className="font-mono text-[10px] uppercase tracking-wider text-emerald-500 mb-2">Strengths</h4>
              <ul className="space-y-1">{result.swot.strengths.map((s, i) => (
                <li key={i} className="text-xs flex gap-2"><span className="text-emerald-500 shrink-0">+</span>{s}</li>
              ))}</ul>
            </div>
            <div className="border border-red-900/20 bg-red-950/10 p-3">
              <h4 className="font-mono text-[10px] uppercase tracking-wider text-red-400 mb-2">Weaknesses</h4>
              <ul className="space-y-1">{result.swot.weaknesses.map((s, i) => (
                <li key={i} className="text-xs flex gap-2"><span className="text-red-400 shrink-0">-</span>{s}</li>
              ))}</ul>
            </div>
            <div className="border border-blue-900/20 bg-blue-950/10 p-3">
              <h4 className="font-mono text-[10px] uppercase tracking-wider text-blue-400 mb-2">Opportunities</h4>
              <ul className="space-y-1">{result.swot.opportunities.map((s, i) => (
                <li key={i} className="text-xs flex gap-2"><span className="text-blue-400 shrink-0">→</span>{s}</li>
              ))}</ul>
            </div>
            <div className="border border-amber-900/20 bg-amber-950/10 p-3">
              <h4 className="font-mono text-[10px] uppercase tracking-wider text-amber-500 mb-2">Threats</h4>
              <ul className="space-y-1">{result.swot.threats.map((s, i) => (
                <li key={i} className="text-xs flex gap-2"><span className="text-amber-500 shrink-0">⚠</span>{s}</li>
              ))}</ul>
            </div>
          </div>
        ) : <p className="text-xs text-muted font-mono">SWOT analysis unavailable for this evaluation.</p>}
      </Section>

      {/* Market Analysis */}
      <Section title="Market Analysis" id="market" icon="🌍" defaultOpen={true}>
        {result.market_analysis ? (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="border border-border/20 p-3">
                <div className="font-mono text-[9px] uppercase text-muted">TAM</div>
                <div className="font-mono text-sm text-cyan-400 mt-1">{result.market_analysis.tam}</div>
              </div>
              <div className="border border-border/20 p-3">
                <div className="font-mono text-[9px] uppercase text-muted">SAM</div>
                <div className="font-mono text-sm text-magenta-400 mt-1">{result.market_analysis.sam}</div>
              </div>
              <div className="border border-border/20 p-3">
                <div className="font-mono text-[9px] uppercase text-muted">SOM</div>
                <div className="font-mono text-sm text-emerald-400 mt-1">{result.market_analysis.som}</div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="border border-border/20 p-3">
                <div className="font-mono text-[9px] uppercase text-muted">Growth Rate</div>
                <div className="font-mono text-sm text-amber-400 mt-1">{result.market_analysis.growth_rate}</div>
              </div>
              <div className="border border-border/20 p-3">
                <div className="font-mono text-[9px] uppercase text-muted">Market Stage</div>
                <div className="font-mono text-sm text-cyan-400 mt-1 capitalize">{result.market_analysis.market_stage}</div>
              </div>
              <div className="border border-border/20 p-3">
                <div className="font-mono text-[9px] uppercase text-muted">Entry Barriers</div>
                <div className="font-mono text-sm text-muted mt-1">{result.market_analysis.entry_barriers}</div>
              </div>
            </div>
          </div>
        ) : <p className="text-xs text-muted font-mono">Market analysis unavailable for this evaluation.</p>}
      </Section>

      {/* Competitor Analysis */}
      <Section title="Competitor Analysis" id="competitors" icon="🏢">
        {result.competitor_analysis && result.competitor_analysis.length > 0 ? (
          <div className="space-y-2">
            {result.competitor_analysis.map((c, i) => (
              <div key={i} className="border border-border/20 p-3 animate-slide-in" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-xs text-foreground font-bold">{c.name}</span>
                  <span className={`text-[9px] font-mono px-1.5 py-0.5 border rounded border-white/10 ${
                    c.threat_level === "high" ? "bg-red-900/30 text-red-400" :
                    c.threat_level === "medium" ? "bg-amber-900/30 text-amber-400" : "bg-emerald-900/30 text-emerald-400"
                  }`}>{c.threat_level}</span>
                </div>
                <p className="text-xs text-muted">{c.description}</p>
                <p className="text-[10px] font-mono text-cyan-400/60 mt-1">Differentiator: {c.differentiator}</p>
              </div>
            ))}
          </div>
        ) : <p className="text-xs text-muted font-mono">No competitor data available for this evaluation.</p>}
      </Section>

      {/* Risk Breakdown */}
      <Section title="Risk Breakdown" id="risks" icon="⚠️">
        {result.risk_breakdown && result.risk_breakdown.length > 0 ? (
          <div className="space-y-2">
            {result.risk_breakdown.map((r, i) => (
              <div key={i} className="border border-border/20 p-3 animate-slide-in" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-[10px] uppercase text-cyan-400/80">{r.category}</span>
                  <SeverityBadge severity={r.severity} />
                </div>
                <p className="text-xs text-foreground">{r.risk}</p>
                <p className="text-[10px] font-mono text-emerald-500/60 mt-1">→ {r.mitigation}</p>
              </div>
            ))}
          </div>
        ) : <p className="text-xs text-muted font-mono">No risk breakdown available for this evaluation.</p>}
      </Section>

      {/* Priority Recommendations */}
      <Section title="Priority Recommendations" id="priorities" icon="🎯" defaultOpen={true}>
        {result.priority_recommendations && result.priority_recommendations.length > 0 ? (
          <div className="space-y-2">
            {result.priority_recommendations.map((r, i) => (
              <div key={i} className="border border-border/20 p-3 animate-slide-in" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="flex items-center gap-2 mb-1">
                  <PriorityBadge priority={r.priority} />
                  <span className="font-mono text-[10px] text-muted">· {r.timeframe}</span>
                </div>
                <p className="text-xs text-foreground">{r.recommendation}</p>
                <div className="flex gap-3 mt-1 text-[10px] font-mono text-muted">
                  <span>Impact: {r.impact}</span>
                  <span>Effort: {r.effort}</span>
                </div>
              </div>
            ))}
          </div>
        ) : <p className="text-xs text-muted font-mono">No priority recommendations available.</p>}
      </Section>

      {/* Feature Roadmap */}
      <Section title="Feature Roadmap" id="roadmap" icon="🗺️">
        {result.feature_roadmap && result.feature_roadmap.length > 0 ? (
          <div className="space-y-2">
            {result.feature_roadmap.map((f, i) => (
              <div key={i} className="flex items-center gap-3 p-2 border border-border/20 animate-slide-in" style={{ animationDelay: `${i * 0.03}s` }}>
                <PriorityBadge priority={f.priority} />
                <div className="flex-1">
                  <span className="text-xs text-foreground">{f.feature}</span>
                </div>
                <div className="flex gap-2 text-[9px] font-mono text-muted">
                  <span className={`px-1.5 py-0.5 border border-white/10 ${
                    f.effort === "low" ? "bg-emerald-900/20 text-emerald-400" :
                    f.effort === "medium" ? "bg-amber-900/20 text-amber-400" : "bg-red-900/20 text-red-400"
                  }`}>{f.effort}</span>
                  <span className={`px-1.5 py-0.5 border border-white/10 ${
                    f.impact === "high" ? "bg-emerald-900/20 text-emerald-400" :
                    f.impact === "medium" ? "bg-amber-900/20 text-amber-400" : "bg-muted/20 text-muted"
                  }`}>{f.impact}</span>
                </div>
              </div>
            ))}
          </div>
        ) : <p className="text-xs text-muted font-mono">No feature roadmap available for this evaluation.</p>}
      </Section>

      {/* Team Requirements */}
      <Section title="Team Requirements" id="team" icon="👥">
        {result.team_requirements && result.team_requirements.length > 0 ? (
          <div className="space-y-2">
            {result.team_requirements.map((t, i) => (
              <div key={i} className="border border-border/20 p-3 animate-slide-in" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-foreground">{t.role}</span>
                    {t.critical && <span className="text-[9px] font-mono px-1 py-0.5 bg-red-900/20 text-red-400 border border-red-800/30 rounded">critical</span>}
                  </div>
                  <span className="font-mono text-[10px] text-cyan-400">x{t.count}</span>
                </div>
                <p className="text-[10px] text-muted mt-1">{t.notes}</p>
              </div>
            ))}
          </div>
        ) : <p className="text-xs text-muted font-mono">No team requirements available.</p>}
      </Section>

      {/* Monetization & Pricing */}
      <Section title="Monetization & Pricing" id="monetization" icon="💰">
        <div className="space-y-3">
          {result.monetization_models && result.monetization_models.length > 0 && (
            <div>
              <h4 className="font-mono text-[10px] uppercase text-emerald-500 mb-2">Revenue Models</h4>
              <div className="flex flex-wrap gap-2">
                {result.monetization_models.map((m, i) => (
                  <span key={i} className="text-xs font-mono border border-emerald-900/20 bg-emerald-950/10 px-2 py-1">{m}</span>
                ))}
              </div>
            </div>
          )}
          {result.pricing_strategies && result.pricing_strategies.length > 0 && (
            <div>
              <h4 className="font-mono text-[10px] uppercase text-amber-500 mb-2">Pricing Strategies</h4>
              <div className="flex flex-wrap gap-2">
                {result.pricing_strategies.map((p, i) => (
                  <span key={i} className="text-xs font-mono border border-amber-900/20 bg-amber-950/10 px-2 py-1">{p}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* Go-to-Market */}
      <Section title="Go-to-Market Strategy" id="gtm" icon="🚀">
        <div className="space-y-3">
          {result.go_to_market_strategy && (
            <div className="border border-border/20 p-3">
              <p className="text-xs leading-relaxed">{result.go_to_market_strategy}</p>
            </div>
          )}
          {result.user_personas && result.user_personas.length > 0 && (
            <div>
              <h4 className="font-mono text-[10px] uppercase text-cyan-400 mb-2">Target Personas</h4>
              <div className="flex flex-wrap gap-2">
                {result.user_personas.map((p, i) => (
                  <span key={i} className="text-xs font-mono border border-cyan-900/20 bg-cyan-950/10 px-2 py-1">{p}</span>
                ))}
              </div>
            </div>
          )}
          {result.similar_startups && result.similar_startups.length > 0 && (
            <div>
              <h4 className="font-mono text-[10px] uppercase text-magenta-400 mb-2">Similar Startups</h4>
              <div className="flex flex-wrap gap-2">
                {result.similar_startups.map((s, i) => (
                  <span key={i} className="text-xs font-mono border border-magenta-900/20 bg-magenta-950/10 px-2 py-1">{s}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* IP & Regulatory */}
      <Section title="IP & Regulatory" id="ipreg" icon="⚖️">
        <div className="space-y-3">
          {result.ip_potential && (
            <div className="border border-border/20 p-3">
              <h4 className="font-mono text-[10px] uppercase text-amber-500 mb-1">IP Potential</h4>
              <p className="text-xs text-muted">{result.ip_potential}</p>
            </div>
          )}
          {result.regulatory_notes && result.regulatory_notes.length > 0 && (
            <div>
              <h4 className="font-mono text-[10px] uppercase text-red-400 mb-2">Regulatory Considerations</h4>
              <ul className="space-y-1">
                {result.regulatory_notes.map((r, i) => (
                  <li key={i} className="text-xs flex gap-2"><span className="text-red-400 shrink-0">⚖</span>{r}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Section>
    </div>
  );
}
