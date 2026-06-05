# AI Sales Research Copilot

Generate professional sales briefings from a company website URL in minutes. Built with FastAPI, LangGraph, and Next.js.

## Features

- **Multi-agent LangGraph workflow**: Research → Analysis → Briefing
- **Structured Pydantic outputs** for every agent step
- **Async job processing** with live progress tracking
- **PDF export** of the final briefing
- **Clean dashboard UI** with inputs on the left, briefing on the right
- **Docker support** for easy deployment

## Quick Start (Local)

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -e .
copy .env.example .env          # Add your CEREBRAS_API_KEY
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
copy .env.local.example .env.local
npm run dev
```

Open http://localhost:3000

## Docker

```bash
# Ensure backend/.env has CEREBRAS_API_KEY set
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API docs: http://localhost:8000/docs

## Workflow

```
Search web (DuckDuckGo) → Crawl pages (crawl4ai) → Research Agent → Analysis Agent → Briefing Agent → PDF
```

| Step | Purpose |
|------|---------|
| Web Search | Find articles and pages about the company |
| Crawl | Extract content from company URL + search results |
| Research | Company overview from gathered content |
| Analysis | Business signals and priorities |
| Briefing | Final report, questions, and executive summary |

Visited sources are shown live during generation and included in the final briefing.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/briefings` | Start async briefing generation |
| GET | `/api/briefings/{job_id}` | Poll job status and result |
| GET | `/api/briefings/{job_id}/pdf` | Download PDF export |
| GET | `/health` | Health check |

## Tech Stack

- **Backend**: Python, FastAPI, LangGraph, LangChain, Pydantic, ReportLab, Crawl4AI, DuckDuckGo Search
- **Frontend**: Next.js 16, React 19, Tailwind CSS 4
- **LLM**: Cerebras (OpenAI-compatible API)
- **Storage**: In-memory job store (no database required you could use SQlite)
