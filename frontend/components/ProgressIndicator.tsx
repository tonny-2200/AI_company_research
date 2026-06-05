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
                      ? "bg-primary text-on-primary shadow-[0_0_10px_rgba(77,142,255,0.4)]"
                      : current
                        ? "bg-primary-container text-on-primary-container ring-2 ring-primary shadow-[0_0_15px_rgba(77,142,255,0.6)]"
                        : "bg-surface-container-high text-on-surface-variant"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </div>
                <span
                  className={`mt-1.5 text-xs font-medium font-headline ${
                    current ? "text-primary" : done ? "text-on-surface" : "text-on-surface-variant"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={`h-0.5 flex-1 mx-1 mb-5 ${
                    active > i ? "bg-primary" : "bg-surface-container-high"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {currentStep && status !== "completed" && status !== "failed" && (
        <p className="mt-4 text-center text-sm font-body text-on-surface-variant animate-pulse">
          {STEP_LABELS[currentStep] ?? `Running ${currentStep}...`}
        </p>
      )}

      {sourcesVisited.length > 0 && (
        <div className="mt-5 rounded-lg border border-outline-variant/30 bg-surface-container p-4">
          <p className="text-xs font-headline font-semibold text-on-surface uppercase tracking-wide mb-3">
            Sources Analyzed ({sourcesVisited.length})
          </p>
          <ul className="space-y-2 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
            {sourcesVisited.map((src, i) => (
              <li key={i} className="flex items-start gap-2 text-xs">
                <span
                  className={`mt-1 shrink-0 h-1.5 w-1.5 rounded-full ${
                    src.status === "success" ? "bg-tertiary-container shadow-[0_0_5px_rgba(223,116,18,0.5)]" : "bg-error"
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-primary hover:text-primary-fixed transition-colors truncate block"
                  >
                    {src.title}
                  </a>
                  <span className="text-on-surface-variant opacity-70 truncate block text-[10px] mt-0.5">{src.url}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
