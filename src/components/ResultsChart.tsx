"use client";

import { useState } from "react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Radar, ResponsiveContainer, Tooltip,
} from "recharts";
import type { EvaluationResult } from "@/lib/types";

export default function ResultsChart({ result }: { result: EvaluationResult }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const coreData = [
    { dimension: "Market", score: result.scores.market_potential },
    { dimension: "Technical", score: result.scores.technical_feasibility },
    { dimension: "Moat", score: result.scores.competitive_moat },
    { dimension: "Team Fit", score: result.scores.team_fit },
    { dimension: "Timing", score: result.scores.timing },
    { dimension: "Overall", score: result.scores.overall_viability },
  ];

  const advancedData = [
    { label: "Scalability", score: result.scores.scalability, color: "#06b6d4" },
    { label: "Monetization", score: result.scores.monetization, color: "#f59e0b" },
    { label: "Funding Readiness", score: result.scores.funding_readiness, color: "#10b981" },
    { label: "Innovation", score: result.scores.innovation_quotient, color: "#d946ef" },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 8) return "#10b981";
    if (score >= 6) return "#c9a84c";
    if (score >= 4) return "#f59e0b";
    return "#f87171";
  };

  return (
    <div className="glass-card p-6 animate-fade-in-up">
      <h2 className="font-mono text-xs uppercase tracking-[3px] text-muted mb-4 flex items-center gap-2">
        <span className="w-1 h-1 rounded-full bg-magenta-400 animate-pulse" />
        Diligence Scores
      </h2>
      <div className="flex flex-col md:flex-row items-center gap-6">
        <div className="w-full max-w-sm">
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={coreData} cx="50%" cy="50%" outerRadius="70%">
              <PolarGrid stroke="rgba(255,255,255,0.06)" />
              <PolarAngleAxis dataKey="dimension" tick={{ fill: "#9895a0", fontSize: 11, fontFamily: "monospace" }} />
              <PolarRadiusAxis angle={30} domain={[0, 10]} tick={{ fill: "#9895a0", fontSize: 10 }} tickCount={6} />
              <Tooltip contentStyle={{ background: "#16161f", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 0, fontSize: 12, fontFamily: "monospace" }} />
              <Radar name="Score" dataKey="score" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.1} strokeWidth={1.5} animationDuration={1200} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-3 w-full">
          {coreData.map((d, i) => {
            const color = getScoreColor(d.score);
            const isActive = activeIndex === i;
            return (
              <div key={d.dimension}
                className={`border p-3 transition-all duration-300 cursor-pointer hover-lift ${isActive ? "border-cyan-400/30 bg-cyan-400/5" : "border-border/30"}`}
                onMouseEnter={() => setActiveIndex(i)}
                onMouseLeave={() => setActiveIndex(null)}
              >
                <div className="font-mono text-[10px] text-muted uppercase tracking-wider">{d.dimension}</div>
                <div className="font-mono text-2xl mt-1" style={{ color }}>{d.score}</div>
                <div className="w-full h-1 mt-2 rounded-full overflow-hidden bg-white/5">
                  <div className="h-full rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${d.score * 10}%`, background: color, boxShadow: isActive ? `0 0 8px ${color}` : "none" }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-border/20">
        <h3 className="font-mono text-[10px] uppercase tracking-[3px] text-muted mb-3">Advanced Metrics</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {advancedData.map((d) => {
            const score = d.score;
            return (
              <div key={d.label} className="border border-border/20 p-3 text-center">
                <div className="font-mono text-3xl" style={{ color: d.color }}>{score}</div>
                <div className="font-mono text-[9px] uppercase tracking-wider text-muted mt-1">{d.label}</div>
                <div className="w-full h-1 mt-2 rounded-full overflow-hidden bg-white/5">
                  <div className="h-full rounded-full" style={{ width: `${score * 10}%`, background: d.color }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
