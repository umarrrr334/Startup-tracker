"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Background3D from "@/components/Background3D";

export default function AuthPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const supabase = getSupabase();
    supabase.auth.getUser().then(({ data: { user } }) => { if (user) router.push("/dashboard"); });
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setMessage("");
    const supabase = getSupabase();
    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setMessage(error.message); else setMessage("Check your email for the confirmation link.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage(error.message); else router.push("/dashboard");
    }
  }

  async function signInWithGitHub() {
    const supabase = getSupabase();
    const { error } = await supabase.auth.signInWithOAuth({ provider: "github" });
    if (error) setMessage(error.message);
  }

  return (
    <>
      <Background3D />
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm animate-fade-in-up">
          <div className="glass-card p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-magenta-400 animate-spin-slow flex items-center justify-center">
                <span className="w-3 h-3 rounded-full bg-[#08080e]" />
              </div>
              <h1 className="text-2xl font-serif tracking-tight text-gradient">
                {mode === "signin" ? "Sign in" : "Create account"}
              </h1>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-muted mb-1">Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                  className="w-full bg-[#101018] border border-border/50 p-3 font-mono text-sm text-foreground focus:outline-none input-glow transition-all duration-300"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-muted mb-1">Password</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6}
                  className="w-full bg-[#101018] border border-border/50 p-3 font-mono text-sm text-foreground focus:outline-none input-glow transition-all duration-300"
                />
              </div>
              <button type="submit"
                className="relative w-full py-3 font-mono text-sm uppercase tracking-wider text-white overflow-hidden group pulse-ring">
                <span className="relative z-10">{mode === "signin" ? "Sign in" : "Sign up"}</span>
              </button>
            </form>

            <div className="mt-4 mb-4 flex items-center gap-3">
              <div className="flex-1 border-t border-border/30" />
              <span className="text-xs font-mono text-muted/50">or</span>
              <div className="flex-1 border-t border-border/30" />
            </div>

            <button onClick={signInWithGitHub}
              className="w-full border border-border/30 py-3 font-mono text-sm text-muted hover:text-cyan-400 hover:border-cyan-400/30 transition-all duration-300 flex items-center justify-center gap-2">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
              Continue with GitHub
            </button>

            {message && (
              <p className="mt-4 text-xs font-mono text-cyan-400/80 animate-fade-in-up">{message}</p>
            )}

            <p className="mt-4 text-xs font-mono text-muted/50 text-center">
              {mode === "signin" ? "No account?" : "Have an account?"}{" "}
              <button onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setMessage(""); }}
                className="text-cyan-400 hover:underline transition-colors">
                {mode === "signin" ? "Sign up" : "Sign in"}
              </button>
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
