"use client";

import { useState } from "react";
import type { BriefingRequest } from "@/lib/api";

interface BriefingFormProps {
  onSubmit: (request: BriefingRequest) => void;
  isLoading: boolean;
}

export default function BriefingForm({ onSubmit, isLoading }: BriefingFormProps) {
  const [form, setForm] = useState<BriefingRequest>({
    company_name: "",
    company_url: "",
    meeting_objective: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="company_name" className="block text-sm font-label font-medium text-on-surface mb-1.5">
          Company Name *
        </label>
        <input
          id="company_name"
          name="company_name"
          type="text"
          required
          placeholder="Acme Corporation"
          value={form.company_name}
          onChange={handleChange}
          className="w-full rounded-lg border border-outline-variant/30 bg-surface-container px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all hover:bg-surface-container-high"
        />
      </div>

      <div>
        <label htmlFor="company_url" className="block text-sm font-label font-medium text-on-surface mb-1.5">
          Company Website URL *
        </label>
        <input
          id="company_url"
          name="company_url"
          type="url"
          required
          placeholder="https://example.com"
          value={form.company_url}
          onChange={handleChange}
          className="w-full rounded-lg border border-outline-variant/30 bg-surface-container px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all hover:bg-surface-container-high"
        />
        <p className="mt-1.5 text-xs text-on-surface-variant">
          The agent will search the web and crawl this site plus related articles.
        </p>
      </div>

      <div>
        <label htmlFor="meeting_objective" className="block text-sm font-label font-medium text-on-surface mb-1.5">
          Meeting Objective *
        </label>
        <textarea
          id="meeting_objective"
          name="meeting_objective"
          required
          rows={4}
          placeholder="Introductory discovery call to explore automation opportunities..."
          value={form.meeting_objective}
          onChange={handleChange}
          className="w-full rounded-lg border border-outline-variant/30 bg-surface-container px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all hover:bg-surface-container-high resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-headline font-semibold text-on-primary shadow-sm transition glow-btn disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? "Researching & Generating..." : "Generate Sales Briefing"}
      </button>
    </form>
  );
}
