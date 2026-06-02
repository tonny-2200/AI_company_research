import type { VisitedSource } from "@/lib/api";

const STEPS: { key: string; label: string }[] = [
  { key: "searching", label: "Search" },
  { key: "crawling", label: "Crawl" },
  { key: "research", label: "Research" },
  { key: "analysis", label: "Analysis" },
  { key: "briefing", label: "Brief" },
];

interface ProgressIndicatorProps {
  status: string;
  currentStep?: string;
  sourcesVisited?: VisitedSource[];
}

function stepIndex(status: string, currentStep?: string): number {
  const step = currentStep ?? status;
  const map: Record<string, number> = {
    pending: -1,
    searching: 0,
    crawling: 1,
    research: 2,
    analysis: 3,
    briefing: 4,
    completed: 5,
  };
  return map[step] ?? -1;
}

const STEP_LABELS: Record<string, string> = {
  searching: "Searching the web for company info...",
  crawling: "Crawling pages with crawl4ai...",
  research: "Running research agent...",
  analysis: "Running analysis agent...",
  briefing: "Generating final briefing...",
};

export default function ProgressIndicator({
  status,
  currentStep,
  sourcesVisited = [],
}: ProgressIndicatorProps) {
  const active = stepIndex(status, currentStep);

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between">
        {STEPS.map((step, i) => {
          const done = active > i;
          const current = active === i;
          return (
            <div key={step.key} className="flex flex-1 items-center">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                    done
                      ? "bg-blue-600 text-white"
                      : current
                        ? "bg-blue-100 text-blue-700 ring-2 ring-blue-600"
                        : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </div>
                <span
                  className={`mt-1.5 text-xs font-medium ${
                    current ? "text-blue-700" : done ? "text-slate-600" : "text-slate-400"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={`h-0.5 flex-1 mx-1 mb-5 ${
                    active > i ? "bg-blue-600" : "bg-slate-200"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {currentStep && status !== "completed" && status !== "failed" && (
        <p className="mt-3 text-center text-sm text-slate-500">
          {STEP_LABELS[currentStep] ?? `Running ${currentStep}...`}
        </p>
      )}

      {sourcesVisited.length > 0 && (
        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2">
            Sites visited ({sourcesVisited.length})
          </p>
          <ul className="space-y-1.5 max-h-40 overflow-y-auto">
            {sourcesVisited.map((src, i) => (
              <li key={i} className="flex items-start gap-2 text-xs">
                <span
                  className={`mt-0.5 shrink-0 h-1.5 w-1.5 rounded-full ${
                    src.status === "success" ? "bg-green-500" : "bg-red-400"
                  }`}
                />
                <div className="min-w-0">
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-blue-600 hover:underline truncate block"
                  >
                    {src.title}
                  </a>
                  <span className="text-slate-400 truncate block">{src.url}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
