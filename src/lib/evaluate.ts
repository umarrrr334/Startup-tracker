import { v4 as uuid } from "uuid";
import { callLLM } from "./ai";
import {
  extractKeywords,
  fetchNews,
  fetchHNSignal,
  fetchTrendData,
  fetchCompetitorSignal,
} from "./sources";
import type { EvaluationResult, SourceItem } from "./types";

const VECTOR_URL = process.env.UPSTASH_VECTOR_REST_URL;
const VECTOR_TOKEN = process.env.UPSTASH_VECTOR_REST_TOKEN;

async function vectorRequest(endpoint: string, body: unknown) {
  if (!VECTOR_URL || !VECTOR_TOKEN) return null;
  const res = await fetch(`${VECTOR_URL}/${endpoint}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${VECTOR_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.warn(`Vector API error (${endpoint}):`, err);
    return null;
  }
  const data = await res.json();
  return data.result ?? null;
}

const SYSTEM_PROMPT = `You are a world-class startup diligence analyst and venture capital advisor. Evaluate the given startup idea using the contextual data provided.

Respond with valid JSON only, using this exact schema:
{
  "scores": {
    "market_potential": <integer 1-10>,
    "technical_feasibility": <integer 1-10>,
    "competitive_moat": <integer 1-10>,
    "team_fit": <integer 1-10>,
    "timing": <integer 1-10>,
    "overall_viability": <integer 1-10>,
    "scalability": <integer 1-10>,
    "monetization": <integer 1-10>,
    "funding_readiness": <integer 1-10>,
    "innovation_quotient": <integer 1-10>
  },
  "summary": "<2-3 paragraph assessment grounded in the provided context>",
  "strengths": ["<3-5 specific strengths>"],
  "risks": ["<3-5 specific risks>"],
  "recommendations": ["<3-5 actionable recommendations>"],
  "swot": {
    "strengths": ["<3-4 internal factors the startup can leverage>"],
    "weaknesses": ["<3-4 internal gaps or disadvantages>"],
    "opportunities": ["<3-4 external market opportunities>"],
    "threats": ["<3-4 external threats from market/competition>"]
  },
  "competitor_analysis": [
    {"name": "<real competitor name>", "description": "<what they do in 1 sentence>", "threat_level": "low|medium|high", "differentiator": "<how the startup differs>"}
  ],
  "risk_breakdown": [
    {"category": "technical|market|operational|financial|regulatory|team", "risk": "<specific risk description>", "severity": "low|medium|high|critical", "mitigation": "<concrete mitigation step>"}
  ],
  "market_analysis": {
    "tam": "<dollar estimate for total addressable market>",
    "sam": "<dollar estimate for serviceable market>",
    "som": "<dollar estimate for obtainable market in 3-5yr>",
    "growth_rate": "<CAGR % or qualitative growth estimate>",
    "market_stage": "emerging|growing|mature|declining",
    "entry_barriers": "<specific barriers: tech, capital, regulation, network effects>"
  },
  "feature_roadmap": [
    {"feature": "<concrete feature name>", "priority": "P0|P1|P2", "effort": "low|medium|high", "impact": "low|medium|high"}
  ],
  "team_requirements": [
    {"role": "<role title>", "count": <positive integer>, "critical": true|false, "notes": "<why this role is needed at this stage>"}
  ],
  "priority_recommendations": [
    {"recommendation": "<specific actionable step>", "priority": "high|medium|low", "impact": "<expected business impact>", "effort": "<effort description>", "timeframe": "short-term|medium-term|long-term"}
  ],
  "monetization_models": ["<2-4 revenue models relevant to this space>"],
  "similar_startups": ["<real startup name>: <what they do>"],
  "regulatory_notes": ["<specific regulation concern>"],
  "ip_potential": "<assessment: patents, trade secrets, data moats, or none>",
  "go_to_market_strategy": "<structured GTM: target channels, partnerships, sales motion, marketing>",
  "user_personas": ["<specific persona: role, pain point, channel to reach>"],
  "pricing_strategies": ["<pricing model with justification>"]
}

Rules:
- Base scores and analysis strictly on the provided context. If context is thin, say so explicitly in the summary and score conservatively (4-6 range).
- Do NOT invent statistics, competitor names, or market data that isn't supported by the context or well-known public knowledge in the domain.
- Scores must be integers 1-10.
- Provide at least 3 items for each array field where possible, 4-5 is better.
- All recommendations must be specific and actionable — not generic.
- SWOT: strengths/weaknesses are internal, opportunities/threats are external.
- Competitor analysis: if context provides competitor names, use them; otherwise describe archetypes.
- Market analysis: base estimates on context data; mark as "estimated" if uncertain.
- Feature roadmap: prioritize P0 as launch-critical features.
- Risk breakdown: include at least 4 distinct categories.
- Priority recommendations: map each to a clear timeframe.
- GTM strategy: mention specific channels (e.g., "LinkedIn outbound + PLG freemium + partnerships with X").`;

export async function runEvaluation(
  ideaText: string,
  userId: string | null = null
): Promise<EvaluationResult> {
  const keywords = extractKeywords(ideaText);

  const [newsItems, hnItems, trendData, competitorItems] = await Promise.all([
    fetchNews(keywords),
    fetchHNSignal(keywords),
    fetchTrendData(keywords),
    fetchCompetitorSignal(keywords),
  ]);

  const allSources: SourceItem[] = [
    ...newsItems,
    ...hnItems,
    ...competitorItems,
  ].map((item) => ({
    ...item,
    retrieved_at: new Date().toISOString(),
  }));

  const ns = `eval:${uuid().slice(0, 8)}`;

  if (allSources.length > 0) {
    const vectors = allSources.map((s, i) => ({
      id: `${ns}:${i}`,
      data: `${s.title} ${s.snippet}`.slice(0, 2000),
      metadata: { source: s.source, title: s.title, url: s.url },
    }));
    await vectorRequest(`upsert-data/${ns}`, vectors);
  }

  let retrievedChunks: string[] = [];
  if (allSources.length > 0) {
    const results = await vectorRequest(`query-data/${ns}`, {
      data: ideaText,
      topK: 8,
      includeMetadata: true,
      includeData: true,
    });
    if (results) {
      retrievedChunks = results
        .filter((r: any) => r.score && r.score > 0.5)
        .map((r: any) => {
          const meta = r.metadata as Record<string, string> | undefined;
          return `[${meta?.source || "unknown"}] ${r.data || ""}${meta?.url ? ` (${meta.url})` : ""}`;
        });
    }
  }

  const contextBlock =
    retrievedChunks.length > 0
      ? retrievedChunks.join("\n\n")
      : "No relevant live context was retrieved from external sources. Base the evaluation on general knowledge of the domain and note the limited data.";

  const userPrompt = `Startup Idea: "${ideaText}"

Context from live sources:
${contextBlock}

Evaluate this startup idea based on the above context. Return only valid JSON.`;

  const { text: llmResponse, provider } = await callLLM(SYSTEM_PROMPT, userPrompt);

  let parsed: any;

  try {
    parsed = JSON.parse(llmResponse);
  } catch {
    const extracted = llmResponse.match(/\{[\s\S]*\}/);
    if (extracted) {
      parsed = JSON.parse(extracted[0]);
    } else {
      parsed = {
        scores: {
          market_potential: 5,
          technical_feasibility: 5,
          competitive_moat: 5,
          team_fit: 5,
          timing: 5,
          overall_viability: 5,
          scalability: 5,
          monetization: 5,
          funding_readiness: 5,
          innovation_quotient: 5,
        },
        summary: "Evaluation parsing failed. Please try again.",
        strengths: [],
        risks: [],
        recommendations: [],
      };
    }
  }

  const sourcesCount: Record<string, number> = {
    news: newsItems.length,
    hackernews: hnItems.length,
    trends: trendData.length > 0 ? 1 : 0,
    web: competitorItems.length,
  };

  return {
    id: uuid(),
    user_id: userId,
    idea_text: ideaText,
    scores: {
      market_potential: parsed.scores?.market_potential ?? 5,
      technical_feasibility: parsed.scores?.technical_feasibility ?? 5,
      competitive_moat: parsed.scores?.competitive_moat ?? 5,
      team_fit: parsed.scores?.team_fit ?? 5,
      timing: parsed.scores?.timing ?? 5,
      overall_viability: parsed.scores?.overall_viability ?? 5,
      scalability: parsed.scores?.scalability ?? 5,
      monetization: parsed.scores?.monetization ?? 5,
      funding_readiness: parsed.scores?.funding_readiness ?? 5,
      innovation_quotient: parsed.scores?.innovation_quotient ?? 5,
    },
    summary: parsed.summary || "",
    strengths: parsed.strengths || [],
    risks: parsed.risks || [],
    recommendations: parsed.recommendations || [],
    sources_used: allSources,
    sources_count: sourcesCount,
    llm_provider_used: provider,
    created_at: new Date().toISOString(),
    is_public: false,
    swot: parsed.swot,
    competitor_analysis: parsed.competitor_analysis || [],
    risk_breakdown: parsed.risk_breakdown || [],
    market_analysis: parsed.market_analysis,
    feature_roadmap: parsed.feature_roadmap || [],
    team_requirements: parsed.team_requirements || [],
    priority_recommendations: parsed.priority_recommendations || [],
    monetization_models: parsed.monetization_models || [],
    similar_startups: parsed.similar_startups || [],
    regulatory_notes: parsed.regulatory_notes || [],
    ip_potential: parsed.ip_potential || "",
    go_to_market_strategy: parsed.go_to_market_strategy || "",
    user_personas: parsed.user_personas || [],
    pricing_strategies: parsed.pricing_strategies || [],
  };
}
