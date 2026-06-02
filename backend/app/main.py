import os
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import BackgroundTasks, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from app.jobs import job_store, process_briefing_job
from app.models import BriefingRequest, JobResponse, JobStatus, JobStatusResponse
from app.services.pdf import generate_briefing_pdf

load_dotenv(Path(__file__).resolve().parent.parent / ".env")


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not os.getenv("CEREBRAS_API_KEY"):
        print("WARNING: CEREBRAS_API_KEY is not set. Briefing generation will fail.")
    yield


app = FastAPI(
    title="AI Sales Research Copilot",
    description="Generate professional sales briefings from company URLs",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:3000").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/api/briefings", response_model=JobResponse)
async def create_briefing(request: BriefingRequest, background_tasks: BackgroundTasks):
    job = await job_store.create(request)
    background_tasks.add_task(process_briefing_job, job.id)
    return JobResponse(
        job_id=job.id,
        status=job.status,
        message="Briefing generation started",
    )


@app.get("/api/briefings/{job_id}", response_model=JobStatusResponse)
async def get_briefing_status(job_id: str):
    job = await job_store.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    return JobStatusResponse(
        job_id=job.id,
        status=job.status,
        current_step=job.current_step,
        error=job.error,
        sources_visited=job.sources_visited,
        result=job.result,
    )


@app.get("/api/briefings/{job_id}/pdf")
async def download_briefing_pdf(job_id: str):
    job = await job_store.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job.status != JobStatus.COMPLETED or not job.result:
        raise HTTPException(status_code=400, detail="Briefing not ready")

    pdf_bytes = generate_briefing_pdf(job.result)
    filename = f"{job.result.company_name.replace(' ', '_')}_briefing.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
