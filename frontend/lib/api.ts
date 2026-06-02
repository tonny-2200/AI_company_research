export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface BriefingRequest {
  company_url: string;
  company_name: string;
  meeting_objective: string;
}

export interface VisitedSource {
  url: string;
  title: string;
  snippet: string;
  status: string;
}

export interface CompanyOverview {
  summary: string;
  industry: string;
  products_and_services: string[];
  target_customers: string[];
  business_model: string;
}

export interface KeyBusinessSignals {
  growth_indicators: string[];
  hiring_indicators: string[];
  expansion_signals: string[];
  technology_adoption_signals: string[];
  strategic_initiatives: string[];
}

export interface OpportunityAssessment {
  value_areas: string[];
  potential_challenges: string[];
  risks: string[];
  suggested_talking_points: string[];
}

export interface SalesBriefing {
  company_name: string;
  sources_visited: VisitedSource[];
  company_overview: CompanyOverview;
  key_business_signals: KeyBusinessSignals;
  opportunity_assessment: OpportunityAssessment;
  discovery_questions: string[];
  meeting_brief: string;
}

export type JobStatus =
  | "pending"
  | "searching"
  | "crawling"
  | "research"
  | "analysis"
  | "briefing"
  | "completed"
  | "failed";

export interface JobStatusResponse {
  job_id: string;
  status: JobStatus;
  current_step?: string;
  error?: string;
  sources_visited: VisitedSource[];
  result?: SalesBriefing;
}

export async function createBriefing(
  request: BriefingRequest
): Promise<{ job_id: string; status: JobStatus }> {
  const res = await fetch(`${API_BASE}/api/briefings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? "Failed to start briefing generation");
  }
  return res.json();
}

export async function getBriefingStatus(
  jobId: string
): Promise<JobStatusResponse> {
  const res = await fetch(`${API_BASE}/api/briefings/${jobId}`);
  if (!res.ok) {
    throw new Error("Failed to fetch briefing status");
  }
  return res.json();
}

export function getPdfDownloadUrl(jobId: string): string {
  return `${API_BASE}/api/briefings/${jobId}/pdf`;
}
