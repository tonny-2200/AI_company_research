from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class JobStatus(str, Enum):
    PENDING = "pending"
    SEARCHING = "searching"
    CRAWLING = "crawling"
    RESEARCH = "research"
    ANALYSIS = "analysis"
    BRIEFING = "briefing"
    COMPLETED = "completed"
    FAILED = "failed"


class BriefingRequest(BaseModel):
    company_url: str = Field(..., description="Company website URL")
    company_name: str = Field(..., min_length=1)
    meeting_objective: str = Field(..., min_length=1)


class VisitedSource(BaseModel):
    url: str
    title: str
    snippet: str = ""
    status: str = "success"


class CompanyOverview(BaseModel):
    summary: str = Field(..., description="What the company does")
    industry: str
    products_and_services: list[str]
    target_customers: list[str]
    business_model: str


class KeyBusinessSignals(BaseModel):
    growth_indicators: list[str]
    hiring_indicators: list[str]
    expansion_signals: list[str]
    technology_adoption_signals: list[str]
    strategic_initiatives: list[str]


class OpportunityAssessment(BaseModel):
    value_areas: list[str]
    potential_challenges: list[str]
    risks: list[str]
    suggested_talking_points: list[str]


class SalesBriefing(BaseModel):
    company_name: str
    sources_visited: list[VisitedSource]
    company_overview: CompanyOverview
    key_business_signals: KeyBusinessSignals
    opportunity_assessment: OpportunityAssessment
    discovery_questions: list[str]
    meeting_brief: str = Field(..., description="Concise executive-ready briefing")


class ResearchOutput(BaseModel):
    company_overview: CompanyOverview
    raw_insights: str = Field(..., description="Additional research notes")


class AnalysisOutput(BaseModel):
    key_business_signals: KeyBusinessSignals


class BriefingOutput(BaseModel):
    opportunity_assessment: OpportunityAssessment
    discovery_questions: list[str]
    meeting_brief: str


class JobResponse(BaseModel):
    job_id: str
    status: JobStatus
    message: str


class JobStatusResponse(BaseModel):
    job_id: str
    status: JobStatus
    current_step: Optional[str] = None
    error: Optional[str] = None
    sources_visited: list[VisitedSource] = []
    result: Optional[SalesBriefing] = None
