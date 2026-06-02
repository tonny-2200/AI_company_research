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
        <label htmlFor="company_name" className="block text-sm font-medium text-slate-700 mb-1.5">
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
          className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <div>
        <label htmlFor="company_url" className="block text-sm font-medium text-slate-700 mb-1.5">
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
          className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
        <p className="mt-1.5 text-xs text-slate-500">
          The agent will search the web and crawl this site plus related articles.
        </p>
      </div>

      <div>
        <label htmlFor="meeting_objective" className="block text-sm font-medium text-slate-700 mb-1.5">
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
          className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? "Researching & Generating..." : "Generate Sales Briefing"}
      </button>
    </form>
  );
}
