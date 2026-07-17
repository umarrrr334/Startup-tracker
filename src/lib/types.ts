export interface EvaluationScores {
  market_potential: number;
  technical_feasibility: number;
  competitive_moat: number;
  team_fit: number;
  timing: number;
  overall_viability: number;
  scalability: number;
  monetization: number;
  funding_readiness: number;
  innovation_quotient: number;
}

export interface SourceItem {
  title: string;
  url: string;
  snippet: string;
  source: "news" | "hackernews" | "trends" | "web";
  retrieved_at: string;
}

export interface SWOTAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface CompetitorInfo {
  name: string;
  description: string;
  threat_level: "low" | "medium" | "high";
  differentiator: string;
}

export interface RiskBreakdown {
  category: string;
  risk: string;
  severity: "low" | "medium" | "high" | "critical";
  mitigation: string;
}

export interface MarketAnalysis {
  tam: string;
  sam: string;
  som: string;
  growth_rate: string;
  market_stage: "emerging" | "growing" | "mature" | "declining";
  entry_barriers: string;
}

export interface FeatureItem {
  feature: string;
  priority: "P0" | "P1" | "P2";
  effort: "low" | "medium" | "high";
  impact: "low" | "medium" | "high";
}

export interface TeamRequirement {
  role: string;
  count: number;
  critical: boolean;
  notes: string;
}

export interface PriorityRecommendation {
  recommendation: string;
  priority: "high" | "medium" | "low";
  impact: string;
  effort: string;
  timeframe: "short-term" | "medium-term" | "long-term";
}

export interface EvaluationResult {
  id: string;
  user_id: string | null;
  idea_text: string;
  scores: EvaluationScores;
  summary: string;
  strengths: string[];
  risks: string[];
  recommendations: string[];
  sources_used: SourceItem[];
  sources_count: Record<string, number>;
  llm_provider_used: "groq" | "gemini";
  created_at: string;
  is_public: boolean;
  // New smart fields
  swot?: SWOTAnalysis;
  competitor_analysis?: CompetitorInfo[];
  risk_breakdown?: RiskBreakdown[];
  market_analysis?: MarketAnalysis;
  feature_roadmap?: FeatureItem[];
  team_requirements?: TeamRequirement[];
  priority_recommendations?: PriorityRecommendation[];
  monetization_models?: string[];
  similar_startups?: string[];
  regulatory_notes?: string[];
  ip_potential?: string;
  go_to_market_strategy?: string;
  user_personas?: string[];
  pricing_strategies?: string[];
}

export interface TrendingItem {
  title: string;
  url: string;
  source: "news" | "hackernews";
  published_at: string;
  relevance_score: number;
}

export interface EvalProgress {
  stage: "pulling" | "retrieving" | "synthesizing" | "done" | "error";
  message: string;
}

export interface CompareResult {
  evaluation_a: EvaluationResult;
  evaluation_b: EvaluationResult;
}
