import os
from typing import Optional, TypedDict

from langchain_openai import ChatOpenAI

from app.models import (
    AnalysisOutput,
    BriefingOutput,
    ResearchOutput,
    SalesBriefing,
    VisitedSource,
)


class WorkflowState(TypedDict):
    company_url: str
    company_name: str
    meeting_objective: str
    research_content: str
    sources_visited: list[VisitedSource]
    research: Optional[ResearchOutput]
    analysis: Optional[AnalysisOutput]
    briefing: Optional[BriefingOutput]
    current_step: str
    error: Optional[str]


def get_llm() -> ChatOpenAI:
    api_key = os.getenv("CEREBRAS_API_KEY")
    if not api_key:
        raise ValueError("CEREBRAS_API_KEY environment variable is not set")

    model = os.getenv("LLM_MODEL", "gpt-oss-120b")
    kwargs: dict = {
        "model": model,
        "api_key": api_key,
        "base_url": os.getenv("CEREBRAS_BASE_URL", "https://api.cerebras.ai/v1"),
        "temperature": 0.3,
    }

    if model == "gpt-oss-120b":
        kwargs["reasoning_effort"] = os.getenv("REASONING_EFFORT", "medium")

    return ChatOpenAI(**kwargs)


async def research_agent(state: WorkflowState) -> dict:
    llm = get_llm().with_structured_output(ResearchOutput)
    sources_list = "\n".join(
        f"- {s.title} ({s.url})" for s in state["sources_visited"] if s.status == "success"
    )
    prompt = f"""You are a B2B sales research analyst. Analyze the company using the gathered web research.

Company Name: {state["company_name"]}
Website URL: {state["company_url"]}
Meeting Objective: {state["meeting_objective"]}

Sources Visited:
{sources_list}

Research Content (from web crawl):
{state["research_content"]}

Using the research content above, produce a thorough company overview.
Be specific and actionable for a salesperson. Cite insights from the sources where possible.
If content is limited, use reasonable inferences but note uncertainty.
"""
    result = await llm.ainvoke(prompt)
    return {"research": result, "current_step": "analysis"}


async def analysis_agent(state: WorkflowState) -> dict:
    llm = get_llm().with_structured_output(AnalysisOutput)
    research = state["research"]
    prompt = f"""You are a business intelligence analyst identifying sales-relevant signals.

Company: {state["company_name"]}
Meeting Objective: {state["meeting_objective"]}

Company Overview:
- Summary: {research.company_overview.summary}
- Industry: {research.company_overview.industry}
- Business Model: {research.company_overview.business_model}
- Products: {", ".join(research.company_overview.products_and_services)}

Research Notes:
{research.raw_insights}

Web Research (excerpt):
{state["research_content"][:6000]}

Identify key business signals that would help a salesperson prepare for a meeting.
Focus on growth, hiring, expansion, technology adoption, and strategic initiatives.
Provide concrete, specific signals rather than generic statements.
"""
    result = await llm.ainvoke(prompt)
    return {"analysis": result, "current_step": "briefing"}


async def briefing_agent(state: WorkflowState) -> dict:
    llm = get_llm().with_structured_output(BriefingOutput)
    research = state["research"]
    analysis = state["analysis"]
    prompt = f"""You are an executive sales briefing writer. Create a final sales preparation package.

Company: {state["company_name"]}
Meeting Objective: {state["meeting_objective"]}

Company Summary: {research.company_overview.summary}
Industry: {research.company_overview.industry}
Key Growth Signals: {", ".join(analysis.key_business_signals.growth_indicators[:5])}
Strategic Initiatives: {", ".join(analysis.key_business_signals.strategic_initiatives[:5])}

Generate:
1. Opportunity assessment with value areas, challenges, risks, and talking points
2. 8-10 personalized discovery questions based on company context
3. A concise executive-ready meeting brief (2-3 paragraphs) that a salesperson can read in 2 minutes

Be professional, specific, and actionable. Avoid generic sales platitudes.
"""
    result = await llm.ainvoke(prompt)
    return {"briefing": result, "current_step": "completed"}


def assemble_briefing(state: WorkflowState) -> SalesBriefing:
    return SalesBriefing(
        company_name=state["company_name"],
        sources_visited=state["sources_visited"],
        company_overview=state["research"].company_overview,
        key_business_signals=state["analysis"].key_business_signals,
        opportunity_assessment=state["briefing"].opportunity_assessment,
        discovery_questions=state["briefing"].discovery_questions,
        meeting_brief=state["briefing"].meeting_brief,
    )
