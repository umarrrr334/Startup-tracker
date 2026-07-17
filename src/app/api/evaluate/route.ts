import { NextRequest, NextResponse } from "next/server";
import { getRatelimit } from "@/lib/ratelimit";
import { runEvaluation } from "@/lib/evaluate";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    let userId: string | null = null;

    if (authHeader.startsWith("Bearer ")) {
      const token = authHeader.slice(7);
      const supabaseAdmin = getSupabaseAdmin();
      if (supabaseAdmin) {
        const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
        if (!error && user) userId = user.id;
      }
    }

    const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "anonymous";
    const identifier = userId || ip;
    const { success, remaining, reset } = await getRatelimit().limit(identifier);

    if (!success) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please wait before submitting again.", remaining, reset },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { idea } = body;

    if (!idea || typeof idea !== "string" || idea.trim().length < 10) {
      return NextResponse.json(
        { error: "Idea must be at least 10 characters." },
        { status: 400 }
      );
    }

    const evaluation = await runEvaluation(idea.trim(), userId);

    if (userId) {
      const supabaseAdmin = getSupabaseAdmin();
      if (supabaseAdmin) {
        await supabaseAdmin.from("evaluations").insert({
          id: evaluation.id,
          user_id: userId,
          idea_text: evaluation.idea_text,
          result: evaluation,
          created_at: evaluation.created_at,
        });
      }
    }

    return NextResponse.json({ evaluation, remaining });
  } catch (err: any) {
    console.error("Evaluation error:", err);
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
