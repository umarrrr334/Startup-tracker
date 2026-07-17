"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import TrendingStrip from "@/components/TrendingStrip";
import EvalForm from "@/components/EvalForm";
import Background3D from "@/components/Background3D";
import dynamic from "next/dynamic";

const RagVisualizer = dynamic(() => import("@/components/RagVisualizer"), {
  ssr: false,
});

export default function Home() {
  const [typedText, setTypedText] = useState("");
  const fullText = "Evaluate any startup idea using live multi-source RAG — news, Hacker News, trends, and web signals.";

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setTypedText(fullText.slice(0, i + 1));
      i++;
      if (i >= fullText.length) clearInterval(interval);
    }, 25);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <Background3D />
      <Navbar />
      <TrendingStrip />

      {/* Full-screen 3D Hero Section */}
      <section className="relative w-full h-[70vh] min-h-[500px] overflow-hidden border-b border-border/30">
        <div className="absolute inset-0 z-0">
          <RagVisualizer />
        </div>
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#08080e] via-transparent to-transparent" />
        <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#08080e]/60 via-transparent to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 z-20 p-8 sm:p-16 max-w-4xl">
          <div className="animate-fade-in-up space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-mono text-[10px] uppercase tracking-[3px] text-emerald-500/70">
                System Online · v2.0
              </span>
            </div>
            <h1 className="text-5xl sm:text-7xl font-serif tracking-tight leading-tight">
              <span className="text-gradient">Diligence</span>
            </h1>
            <p className="text-muted font-mono text-sm sm:text-base leading-relaxed max-w-2xl min-h-[1.5rem]">
              {typedText}
              <span className="text-cyan-400 animate-pulse">▌</span>
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              {[
                { label: "Live Sources", value: "4", color: "text-cyan-400" },
                { label: "Vector Dims", value: "1536", color: "text-magenta-400" },
                { label: "Rate Limit", value: "5/min", color: "text-emerald-400" },
                { label: "LLMs", value: "2", color: "text-amber-400" },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  className={`glass-card px-4 py-2 animate-fade-in-up stagger-${i + 1}`}
                >
                  <span className="font-mono text-[10px] text-muted uppercase tracking-wider block">
                    {stat.label}
                  </span>
                  <span className={`font-mono text-lg ${stat.color}`}>{stat.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-16 space-y-24">
        {/* Eval Form */}
        <section className="max-w-3xl mx-auto w-full animate-fade-in-up stagger-2">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <h2 className="font-mono text-xs uppercase tracking-[3px] text-cyan-400/80">
              Evaluate Your Startup Idea
            </h2>
          </div>
          <EvalForm />
        </section>

        {/* Tech Stack */}
        <section className="w-full animate-fade-in-up stagger-3">
          <div className="section-divider mb-8" />
          <div className="flex flex-wrap items-center justify-center gap-8 py-8">
            {[
              { name: "Next.js 16", color: "text-white" },
              { name: "Groq", color: "text-cyan-400" },
              { name: "Upstash", color: "text-emerald-400" },
              { name: "Supabase", color: "text-amber-400" },
              { name: "Three.js", color: "text-magenta-400" },
              { name: "Gemini", color: "text-blue-400" },
            ].map((tech, i) => (
              <div
                key={tech.name}
                className={`animate-fade-in-up stagger-${i + 1} text-center`}
              >
                <div className="text-xs font-mono uppercase tracking-widest text-muted/50 mb-1">
                  powered by
                </div>
                <div className={`text-sm font-mono font-bold ${tech.color}`}>
                  {tech.name}
                </div>
              </div>
            ))}
          </div>
          <div className="section-divider mt-8" />
        </section>
      </main>

      <footer className="border-t border-border/20 py-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/[0.02] to-transparent pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="w-1 h-1 rounded-full bg-cyan-400/50" />
            <span className="text-xs font-mono text-muted/60">
              Diligence · Open source portfolio project
            </span>
            <span className="w-1 h-1 rounded-full bg-magenta-400/50" />
          </div>
          <div className="flex justify-center gap-4 text-[10px] font-mono text-muted/30">
            <span className="hover:text-cyan-400/50 transition-colors">Next.js 16</span>
            <span className="hover:text-cyan-400/50 transition-colors">Groq</span>
            <span className="hover:text-cyan-400/50 transition-colors">Upstash</span>
            <span className="hover:text-cyan-400/50 transition-colors">Supabase</span>
            <span className="hover:text-cyan-400/50 transition-colors">Three.js</span>
          </div>
        </div>
      </footer>
    </>
  );
}
