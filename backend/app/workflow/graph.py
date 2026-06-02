from langgraph.graph import END, START, StateGraph

from app.models import VisitedSource
from app.workflow.state import (
    WorkflowState,
    analysis_agent,
    assemble_briefing,
    briefing_agent,
    research_agent,
)


def build_workflow():
    graph = StateGraph(WorkflowState)

    graph.add_node("research", research_agent)
    graph.add_node("analysis", analysis_agent)
    graph.add_node("briefing", briefing_agent)

    graph.add_edge(START, "research")
    graph.add_edge("research", "analysis")
    graph.add_edge("analysis", "briefing")
    graph.add_edge("briefing", END)

    return graph.compile()


async def run_workflow(
    company_url: str,
    company_name: str,
    meeting_objective: str,
    research_content: str,
    sources_visited: list[VisitedSource],
    on_step=None,
) -> tuple[WorkflowState, object]:
    workflow = build_workflow()

    initial_state: WorkflowState = {
        "company_url": company_url,
        "company_name": company_name,
        "meeting_objective": meeting_objective,
        "research_content": research_content,
        "sources_visited": sources_visited,
        "research": None,
        "analysis": None,
        "briefing": None,
        "current_step": "research",
        "error": None,
    }

    final_state = initial_state
    async for event in workflow.astream(initial_state):
        for node_name, node_output in event.items():
            final_state = {**final_state, **node_output}
            if on_step:
                await on_step(node_name, final_state.get("current_step", node_name))

    return final_state, assemble_briefing(final_state)
