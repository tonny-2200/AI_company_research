"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import BriefingDisplay from "@/components/BriefingDisplay";
import BriefingForm from "@/components/BriefingForm";
import ProgressIndicator from "@/components/ProgressIndicator";
import {
  createBriefing,
  getBriefingStatus,
  type BriefingRequest,
  type JobStatus,
  type SalesBriefing,
  type VisitedSource,
} from "@/lib/api";

export default function Dashboard() {
  const [isLoading, setIsLoading] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<JobStatus | null>(null);
  const [currentStep, setCurrentStep] = useState<string | undefined>();
  const [sourcesVisited, setSourcesVisited] = useState<VisitedSource[]>([]);
  const [briefing, setBriefing] = useState<SalesBriefing | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const pollStatus = useCallback(
    (id: string) => {
      stopPolling();
      pollRef.current = setInterval(async () => {
        try {
          const res = await getBriefingStatus(id);
          setStatus(res.status);
          setCurrentStep(res.current_step);
          setSourcesVisited(res.sources_visited ?? []);

          if (res.status === "completed" && res.result) {
            setBriefing(res.result);
            setIsLoading(false);
            stopPolling();
          } else if (res.status === "failed") {
            setError(res.error ?? "Briefing generation failed");
            setIsLoading(false);
            stopPolling();
          }
        } catch {
          setError("Lost connection to server");
          setIsLoading(false);
          stopPolling();
        }
      }, 2000);
    },
    [stopPolling]
  );

  useEffect(() => () => stopPolling(), [stopPolling]);

  const handleSubmit = async (request: BriefingRequest) => {
    setIsLoading(true);
    setError(null);
    setBriefing(null);
    setJobId(null);
    setStatus(null);
    setSourcesVisited([]);

    try {
      const res = await createBriefing(request);
      setJobId(res.job_id);
      setStatus(res.status);
      pollStatus(res.job_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white text-sm font-bold">
              SR
            </div>
            <div>
              <h1 className="text-lg font-semibold text-slate-900">
                AI Sales Research Copilot
              </h1>
              <p className="text-sm text-slate-500">
                Prepare for sales meetings in minutes
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
          {/* Left panel — inputs */}
          <div className="lg:col-span-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900 mb-1">
                Meeting Details
              </h2>
              <p className="text-sm text-slate-500 mb-6">
                Enter company name and URL — the agent will search the web and crawl sources
              </p>
              <BriefingForm onSubmit={handleSubmit} isLoading={isLoading} />
            </div>
          </div>

          {/* Right panel — briefing output */}
          <div className="lg:col-span-3">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm min-h-[600px]">
              <h2 className="text-base font-semibold text-slate-900 mb-1">
                Generated Briefing
              </h2>
              <p className="text-sm text-slate-500 mb-6">
                Your AI-generated sales research report
              </p>

              {error && (
                <div className="rounded-lg bg-red-50 border border-red-100 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}

              {isLoading && status && (
                <ProgressIndicator
                  status={status}
                  currentStep={currentStep}
                  sourcesVisited={sourcesVisited}
                />
              )}

              {!isLoading && !briefing && !error && (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 mb-4">
                    <svg className="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-slate-600">
                    No briefing generated yet
                  </p>
                  <p className="text-sm text-slate-400 mt-1 max-w-xs">
                    Fill in the form and click Generate to create your sales briefing
                  </p>
                </div>
              )}

              {briefing && jobId && (
                <BriefingDisplay briefing={briefing} jobId={jobId} />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
