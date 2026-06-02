import asyncio
import uuid
from dataclasses import dataclass, field
from datetime import datetime
from typing import Optional

from app.models import BriefingRequest, JobStatus, SalesBriefing, VisitedSource
from app.services.research import gather_company_research
from app.workflow.graph import run_workflow


@dataclass
class Job:
    id: str
    status: JobStatus
    request: BriefingRequest
    current_step: Optional[str] = None
    error: Optional[str] = None
    sources_visited: list[VisitedSource] = field(default_factory=list)
    result: Optional[SalesBriefing] = None
    created_at: datetime = field(default_factory=datetime.utcnow)
    updated_at: datetime = field(default_factory=datetime.utcnow)


class JobStore:
    def __init__(self) -> None:
        self._jobs: dict[str, Job] = {}
        self._lock = asyncio.Lock()

    async def create(self, request: BriefingRequest) -> Job:
        job_id = str(uuid.uuid4())
        job = Job(id=job_id, status=JobStatus.PENDING, request=request)
        async with self._lock:
            self._jobs[job_id] = job
        return job

    async def get(self, job_id: str) -> Optional[Job]:
        async with self._lock:
            return self._jobs.get(job_id)

    async def update(
        self,
        job_id: str,
        *,
        status: Optional[JobStatus] = None,
        current_step: Optional[str] = None,
        error: Optional[str] = None,
        sources_visited: Optional[list[VisitedSource]] = None,
        result: Optional[SalesBriefing] = None,
    ) -> None:
        async with self._lock:
            job = self._jobs.get(job_id)
            if not job:
                return
            if status is not None:
                job.status = status
            if current_step is not None:
                job.current_step = current_step
            if error is not None:
                job.error = error
            if sources_visited is not None:
                job.sources_visited = sources_visited
            if result is not None:
                job.result = result
            job.updated_at = datetime.utcnow()

    async def append_source(self, job_id: str, source: VisitedSource) -> None:
        async with self._lock:
            job = self._jobs.get(job_id)
            if job:
                job.sources_visited.append(source)
                job.updated_at = datetime.utcnow()


STEP_TO_STATUS = {
    "searching": JobStatus.SEARCHING,
    "crawling": JobStatus.CRAWLING,
    "research": JobStatus.RESEARCH,
    "analysis": JobStatus.ANALYSIS,
    "briefing": JobStatus.BRIEFING,
    "completed": JobStatus.COMPLETED,
}


job_store = JobStore()


async def process_briefing_job(job_id: str) -> None:
    job = await job_store.get(job_id)
    if not job:
        return

    req = job.request

    async def on_step(node_name: str, step: str) -> None:
        status = STEP_TO_STATUS.get(step, JobStatus.PENDING)
        await job_store.update(job_id, status=status, current_step=step)

    async def on_source(source) -> None:
        visited = VisitedSource(
            url=source.url,
            title=source.title,
            snippet=source.snippet,
            status=source.status,
        )
        await job_store.append_source(job_id, visited)

    try:
        await job_store.update(
            job_id, status=JobStatus.SEARCHING, current_step="searching"
        )

        await job_store.update(
            job_id, status=JobStatus.CRAWLING, current_step="crawling"
        )
        research = await gather_company_research(
            company_name=req.company_name,
            company_url=req.company_url,
            on_source=on_source,
        )

        sources = [
            VisitedSource(
                url=s.url, title=s.title, snippet=s.snippet, status=s.status
            )
            for s in research.sources
        ]
        await job_store.update(job_id, sources_visited=sources)

        await job_store.update(job_id, status=JobStatus.RESEARCH, current_step="research")
        _, briefing = await run_workflow(
            company_url=req.company_url,
            company_name=req.company_name,
            meeting_objective=req.meeting_objective,
            research_content=research.combined_content,
            sources_visited=sources,
            on_step=on_step,
        )

        await job_store.update(
            job_id,
            status=JobStatus.COMPLETED,
            current_step="completed",
            result=briefing,
        )
    except Exception as exc:
        await job_store.update(
            job_id,
            status=JobStatus.FAILED,
            error=str(exc),
        )
