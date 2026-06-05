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
    <div className="min-h-screen bg-background text-on-background font-body relative overflow-x-hidden selection:bg-primary-container selection:text-on-primary-container">
      {/* Ambient Background Glow */}
      <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary-container/10 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="fixed bottom-[-20%] right-[-10%] w-[40%] h-[40%] bg-secondary-container/10 rounded-full blur-[100px] pointer-events-none z-0"></div>

      <header className="fixed top-0 w-full z-50 flex items-center px-6 h-16 bg-surface-container/80 backdrop-blur-xl border-b border-outline-variant/30 shadow-md">
        <div className="mx-auto max-w-7xl w-full flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-on-primary text-sm font-bold shadow-lg shadow-primary/20">
            SR
          </div>
          <div>
            <h1 className="text-lg font-headline font-semibold text-on-surface">
              AI Sales Research Copilot
            </h1>
            <p className="text-xs text-on-surface-variant">
              Prepare for sales meetings in minutes
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pt-24 pb-8 relative z-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
          {/* Left panel — inputs */}
          <div className="lg:col-span-2">
            <div className="glass-panel rounded-xl p-6 shadow-xl relative overflow-hidden">
              <h2 className="text-lg font-headline font-semibold text-on-surface mb-1">
                Meeting Details
              </h2>
              <p className="text-sm text-on-surface-variant mb-6">
                Enter company name and URL — the agent will search the web and crawl sources
              </p>
              <BriefingForm onSubmit={handleSubmit} isLoading={isLoading} />
            </div>
          </div>

          {/* Right panel — briefing output */}
          <div className="lg:col-span-3">
            <div className="glass-panel rounded-xl p-6 shadow-xl min-h-[600px] relative overflow-hidden">
              <h2 className="text-lg font-headline font-semibold text-on-surface mb-1">
                Generated Briefing
              </h2>
              <p className="text-sm text-on-surface-variant mb-6 border-b border-outline-variant/20 pb-4">
                Your AI-generated sales research report
              </p>

              {error && (
                <div className="rounded-lg bg-error-container/20 border border-error/50 p-4 text-sm text-error mb-4">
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
                <div className="flex flex-col items-center justify-center py-24 text-center mt-12">
                  <div className="w-20 h-20 rounded-full bg-surface-container-high border border-outline-variant/30 flex items-center justify-center mb-6 shadow-lg relative">
                    <span className="material-symbols-outlined text-4xl text-primary opacity-80">
                      analytics
                    </span>
                  </div>
                  <p className="text-base font-headline font-medium text-on-surface">
                    Awaiting Configuration
                  </p>
                  <p className="text-sm text-on-surface-variant mt-2 max-w-xs">
                    Fill in the form and click <strong className="text-primary">Generate</strong> to create your sales briefing.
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
