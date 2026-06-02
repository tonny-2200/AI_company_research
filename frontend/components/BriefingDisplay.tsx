import type { SalesBriefing, VisitedSource } from "@/lib/api";

interface BriefingDisplayProps {
  briefing: SalesBriefing;
  jobId: string;
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-b border-slate-100 pb-6 last:border-0 last:pb-0">
      <h3 className="text-base font-semibold text-slate-900 mb-3">{title}</h3>
      {children}
    </section>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2 text-sm text-slate-600 leading-relaxed">
          <span className="text-blue-500 mt-1 shrink-0">•</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function SubHeading({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="text-sm font-medium text-slate-700 mt-4 mb-2 first:mt-0">
      {children}
    </h4>
  );
}

function SourcesList({ sources }: { sources: VisitedSource[] }) {
  return (
    <ul className="space-y-2">
      {sources.map((src, i) => (
        <li
          key={i}
          className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3"
        >
          <span
            className={`mt-1.5 shrink-0 h-2 w-2 rounded-full ${
              src.status === "success" ? "bg-green-500" : "bg-red-400"
            }`}
          />
          <div className="min-w-0 flex-1">
            <a
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-blue-600 hover:underline"
            >
              {src.title}
            </a>
            <p className="text-xs text-slate-400 truncate mt-0.5">{src.url}</p>
            {src.snippet && src.status === "success" && (
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{src.snippet}</p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function BriefingDisplay({ briefing, jobId }: BriefingDisplayProps) {
  const { company_overview: ov, key_business_signals: sig, opportunity_assessment: opp } = briefing;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{briefing.company_name}</h2>
          <p className="text-sm text-slate-500 mt-0.5">Sales Meeting Briefing</p>
        </div>
        <a
          href={`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/api/briefings/${jobId}/pdf`}
          download
          className="shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          Export PDF
        </a>
      </div>

      <div className="rounded-xl bg-blue-50 border border-blue-100 p-4">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">Executive Summary</h3>
        <p className="text-sm text-blue-800 leading-relaxed whitespace-pre-line">
          {briefing.meeting_brief}
        </p>
      </div>

      {briefing.sources_visited.length > 0 && (
        <Section title={`Sources Visited (${briefing.sources_visited.length})`}>
          <SourcesList sources={briefing.sources_visited} />
        </Section>
      )}

      <Section title="Company Overview">
        <p className="text-sm text-slate-600 leading-relaxed mb-3">{ov.summary}</p>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Industry</p>
            <p className="text-sm text-slate-800 mt-0.5">{ov.industry}</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Business Model</p>
            <p className="text-sm text-slate-800 mt-0.5">{ov.business_model}</p>
          </div>
        </div>
        <SubHeading>Products & Services</SubHeading>
        <BulletList items={ov.products_and_services} />
        <SubHeading>Target Customers</SubHeading>
        <BulletList items={ov.target_customers} />
      </Section>

      <Section title="Key Business Signals">
        <SubHeading>Growth Indicators</SubHeading>
        <BulletList items={sig.growth_indicators} />
        <SubHeading>Hiring Indicators</SubHeading>
        <BulletList items={sig.hiring_indicators} />
        <SubHeading>Expansion Signals</SubHeading>
        <BulletList items={sig.expansion_signals} />
        <SubHeading>Technology Adoption</SubHeading>
        <BulletList items={sig.technology_adoption_signals} />
        <SubHeading>Strategic Initiatives</SubHeading>
        <BulletList items={sig.strategic_initiatives} />
      </Section>

      <Section title="Opportunity Assessment">
        <SubHeading>Value Areas</SubHeading>
        <BulletList items={opp.value_areas} />
        <SubHeading>Suggested Talking Points</SubHeading>
        <BulletList items={opp.suggested_talking_points} />
        <SubHeading>Potential Challenges</SubHeading>
        <BulletList items={opp.potential_challenges} />
        <SubHeading>Risks</SubHeading>
        <BulletList items={opp.risks} />
      </Section>

      <Section title="Discovery Questions">
        <ol className="space-y-2">
          {briefing.discovery_questions.map((q, i) => (
            <li key={i} className="flex gap-3 text-sm text-slate-600 leading-relaxed">
              <span className="shrink-0 flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                {i + 1}
              </span>
              <span>{q}</span>
            </li>
          ))}
        </ol>
      </Section>
    </div>
  );
}
