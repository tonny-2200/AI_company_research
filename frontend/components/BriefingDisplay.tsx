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
    <section className="border-b border-outline-variant/20 pb-6 last:border-0 last:pb-0">
      <h3 className="text-base font-headline font-semibold text-on-surface mb-3">{title}</h3>
      {children}
    </section>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2 text-sm text-on-surface-variant leading-relaxed">
          <span className="text-primary mt-1 shrink-0">•</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function SubHeading({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="text-sm font-headline font-medium text-on-surface mt-4 mb-2 first:mt-0">
      {children}
    </h4>
  );
}

function SourcesList({ sources }: { sources: VisitedSource[] }) {
  return (
    <ul className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
      {sources.map((src, i) => (
        <li
          key={i}
          className="flex items-start gap-3 rounded-lg border border-outline-variant/30 bg-surface-container p-3 transition-colors hover:bg-surface-container-high"
        >
          <span
            className={`mt-1.5 shrink-0 h-2 w-2 rounded-full ${
              src.status === "success" ? "bg-tertiary-container shadow-[0_0_5px_rgba(223,116,18,0.5)]" : "bg-error"
            }`}
          />
          <div className="min-w-0 flex-1">
            <a
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-primary hover:text-primary-fixed transition-colors"
            >
              {src.title}
            </a>
            <p className="text-xs text-on-surface-variant opacity-70 truncate mt-0.5">{src.url}</p>
            {src.snippet && src.status === "success" && (
              <p className="text-xs text-on-surface-variant mt-1.5 line-clamp-2 border-l-2 border-outline-variant/50 pl-2">{src.snippet}</p>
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
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-headline font-bold text-on-surface">{briefing.company_name}</h2>
          <p className="text-sm text-on-surface-variant mt-0.5">Sales Meeting Briefing</p>
        </div>
        <a
          href={`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/api/briefings/${jobId}/pdf`}
          download
          className="shrink-0 rounded-lg border border-outline-variant/30 bg-surface-container px-3.5 py-2 text-sm font-medium text-on-surface shadow-sm transition hover:bg-surface-container-high"
        >
          Export PDF
        </a>
      </div>

      <div className="rounded-xl bg-primary-container/10 border border-primary/20 p-5 shadow-[inset_0_0_20px_rgba(77,142,255,0.05)] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
        <h3 className="text-sm font-headline font-semibold text-primary mb-3 relative z-10">Executive Summary</h3>
        <p className="text-sm text-on-surface leading-relaxed whitespace-pre-line relative z-10">
          {briefing.meeting_brief}
        </p>
      </div>

      {briefing.sources_visited.length > 0 && (
        <Section title={`Sources Analyzed (${briefing.sources_visited.length})`}>
          <SourcesList sources={briefing.sources_visited} />
        </Section>
      )}

      <Section title="Company Overview">
        <p className="text-sm text-on-surface-variant leading-relaxed mb-4">{ov.summary}</p>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="rounded-lg border border-outline-variant/30 bg-surface-container p-4 hover:bg-surface-container-high transition-colors">
            <p className="text-xs font-headline font-medium text-on-surface-variant uppercase tracking-wider">Industry</p>
            <p className="text-sm font-medium text-on-surface mt-1">{ov.industry}</p>
          </div>
          <div className="rounded-lg border border-outline-variant/30 bg-surface-container p-4 hover:bg-surface-container-high transition-colors">
            <p className="text-xs font-headline font-medium text-on-surface-variant uppercase tracking-wider">Business Model</p>
            <p className="text-sm font-medium text-on-surface mt-1">{ov.business_model}</p>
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
        <ol className="space-y-3">
          {briefing.discovery_questions.map((q, i) => (
            <li key={i} className="flex gap-3 text-sm text-on-surface-variant leading-relaxed bg-surface-container border border-outline-variant/20 rounded-lg p-3">
              <span className="shrink-0 flex h-6 w-6 items-center justify-center rounded-full bg-surface-container-high text-xs font-semibold text-primary">
                {i + 1}
              </span>
              <span className="mt-0.5">{q}</span>
            </li>
          ))}
        </ol>
      </Section>
    </div>
  );
}
