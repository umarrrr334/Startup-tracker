"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";
import Link from "next/link";

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const supabase = getSupabase();
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener?.subscription.unsubscribe();
  }, []);

  return (
    <nav className="border-b border-border/30 px-4 sm:px-6 py-4 flex items-center justify-between relative bg-[#08080e]/80 backdrop-blur-xl sticky top-0 z-50">
      <Link href="/" className="group flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 via-magenta-400 to-gold-400 animate-spin-slow flex items-center justify-center">
          <span className="w-3 h-3 rounded-full bg-[#08080e]" />
        </div>
        <div>
          <span className="text-lg font-serif tracking-tight text-gradient">
            Diligence
          </span>
          <span className="text-muted/40 text-[10px] ml-2 font-mono hidden sm:inline">
            · Real-time RAG
          </span>
        </div>
      </Link>

      {/* Desktop */}
      <div className="hidden md:flex items-center gap-6 text-sm font-mono">
        {user ? (
          <>
            <Link href="/dashboard" className="text-muted hover:text-cyan-400 transition-all duration-300 relative after:absolute after:bottom-[-4px] after:left-0 after:h-[1px] after:w-0 after:bg-cyan-400 after:transition-all after:duration-300 hover:after:w-full">
              History
            </Link>
            <Link href="/compare" className="text-muted hover:text-magenta-400 transition-all duration-300 relative after:absolute after:bottom-[-4px] after:left-0 after:h-[1px] after:w-0 after:bg-magenta-400 after:transition-all after:duration-300 hover:after:w-full">
              Compare
            </Link>
            <span className="text-muted/30">|</span>
            <span className="text-cyan-400/60 text-xs">{user.email?.split("@")[0]}</span>
            <button
              onClick={() => { getSupabase().auth.signOut(); }}
              className="text-muted hover:text-red-400 transition-colors duration-300 text-xs"
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            <Link href="/compare" className="text-muted hover:text-magenta-400 transition-all duration-300 relative after:absolute after:bottom-[-4px] after:left-0 after:h-[1px] after:w-0 after:bg-magenta-400 after:transition-all after:duration-300 hover:after:w-full">
              Compare
            </Link>
            <Link
              href="/auth"
              className="relative px-5 py-2 text-xs uppercase tracking-wider font-mono text-white overflow-hidden group pulse-ring rounded"
            >
              <span className="relative z-10">Sign in</span>
            </Link>
          </>
        )}
      </div>

      {/* Mobile hamburger */}
      <button
        onClick={() => setMenuOpen(!menuOpen)}
        className="md:hidden flex flex-col gap-1 p-2"
      >
        <span className={`block w-5 h-[1.5px] bg-muted transition-all duration-300 ${menuOpen ? "rotate-45 translate-y-[3.5px]" : ""}`} />
        <span className={`block w-5 h-[1.5px] bg-muted transition-all duration-300 ${menuOpen ? "opacity-0" : ""}`} />
        <span className={`block w-5 h-[1.5px] bg-muted transition-all duration-300 ${menuOpen ? "-rotate-45 -translate-y-[3.5px]" : ""}`} />
      </button>

      {menuOpen && (
        <div className="absolute top-full left-0 right-0 bg-[#08080e]/95 backdrop-blur-xl border-b border-border/30 p-4 flex flex-col gap-3 md:hidden animate-fade-in-up z-50">
          {user ? (
            <>
              <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="font-mono text-sm text-muted hover:text-cyan-400">History</Link>
              <Link href="/compare" onClick={() => setMenuOpen(false)} className="font-mono text-sm text-muted hover:text-magenta-400">Compare</Link>
              <span className="font-mono text-xs text-cyan-400/60">{user.email}</span>
              <button onClick={() => { getSupabase().auth.signOut(); setMenuOpen(false); }} className="font-mono text-sm text-red-400 text-left">Sign out</button>
            </>
          ) : (
            <>
              <Link href="/compare" onClick={() => setMenuOpen(false)} className="font-mono text-sm text-muted hover:text-magenta-400">Compare</Link>
              <Link href="/auth" onClick={() => setMenuOpen(false)} className="font-mono text-sm text-cyan-400">Sign in</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
