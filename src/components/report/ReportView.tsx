import { AlertTriangle } from 'lucide-react'
import { useMemo } from 'react'
import type { Report } from '@/schema/report'
import { formatDate, formatValue, safeUrl, signed } from '@/lib/format'
import { cn } from '@/lib/utils'
import { ReportContext } from './context'
import { ClaimItem, ClaimList } from './ClaimItem'
import { ReportCharts } from './Charts'
import { Section, SubHeading } from './Section'
import { TagBadge, TAG_LEGEND } from './TagBadge'

export interface ReportViewProps {
  report: Report
  /** Phase 3: "Report an error" on each claim. Does nothing until passed. */
  onReportClaim?: (claimId: string, claimText: string) => void
  /** Phase 3: "Updated on <date> because <trigger>". */
  updatedNote?: string
  /** When true (default), no per-claim actions are shown. */
  readOnly?: boolean
  /** Soft warnings from validation (unknown source ids, schema version). */
  warnings?: string[]
}

const FIN_LABELS: Record<string, string> = {
  revenue_profit_trend: 'Revenue and profit trend',
  margins: 'Margins',
  returns_roe_roce: 'Returns (ROE, ROCE)',
  debt_and_cash_flow: 'Debt and cash flow',
  working_capital_inventory: 'Working capital and inventory',
  valuation: 'Valuation',
  shareholding: 'Shareholding',
}
const BIZ_LABELS: Record<string, string> = {
  what_the_company_does: 'What the company does',
  industry_and_demand_drivers: 'Industry and demand drivers',
  policy_and_regulatory_triggers: 'Policy and regulatory triggers',
  market_share_and_moat: 'Market share and moat',
  government_dependence: 'Government dependence',
  competition: 'Competition',
}
const label = (map: Record<string, string>, key: string) =>
  map[key] ?? key.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())

function ClaimGroups({ groups, labels }: { groups: Record<string, Report['summary']['top_risks']>; labels: Record<string, string> }) {
  const keys = [...Object.keys(labels).filter((k) => k in groups), ...Object.keys(groups).filter((k) => !(k in labels))]
  return (
    <>
      {keys.map((k) => (
        <div key={k}>
          <SubHeading>{label(labels, k)}</SubHeading>
          <ClaimList claims={groups[k]} />
        </div>
      ))}
    </>
  )
}

function Level({ name, value }: { name: string; value: string }) {
  return (
    <span className="rounded border px-1.5 py-0.5 text-[11px]">
      {name}: <span className="font-medium">{value}</span>
    </span>
  )
}

export function ReportView({ report, onReportClaim, updatedNote, readOnly = true, warnings = [] }: ReportViewProps) {
  const sources = useMemo(() => new Map(report.sources.map((s) => [s.id, s])), [report.sources])
  const { company, market_data: md, valuation: val, summary } = report
  const highlighted = summary.key_numbers.filter((k) => k.highlight)
  const tiles = (highlighted.length ? highlighted : summary.key_numbers).slice(0, 6)
  const marketCap = md.market_cap_cr ?? val?.market_cap_cr ?? null
  const capIsEstimate = md.market_cap_cr === null && val?.market_cap_cr != null
  const cr = report.sections.catalysts_and_risks
  const scenarios = report.sections.scenarios

  return (
    <ReportContext.Provider value={{ sources, onReportClaim, readOnly }}>
      <article className="mx-auto max-w-2xl px-4 pb-10">
        {/* SUMMARY: fits about one phone screen */}
        <header className="pt-4">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <h1 className="text-2xl font-bold leading-tight">{company.name}</h1>
            <span className="text-sm text-muted-foreground">{company.ticker}</span>
          </div>
          <p className="text-sm text-muted-foreground">
            {company.sector} · as of {formatDate(company.as_of)}
          </p>
          {updatedNote && <p className="mt-1 text-xs text-muted-foreground">{updatedNote}</p>}

          <div className="mt-3 flex flex-wrap items-end gap-x-4 gap-y-1">
            <div>
              <span className="text-2xl font-semibold tabular-nums">{formatValue(md.price, md.currency)}</span>
              {md.change_pct !== null && (
                <span className={cn('ml-2 text-sm tabular-nums', md.change_pct < 0 ? 'text-red-700 dark:text-red-400' : 'text-green-700 dark:text-green-400')}>
                  {signed(md.change_pct)}
                </span>
              )}
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Mkt cap </span>
              <span className="tabular-nums">{formatValue(marketCap, 'INR crore')}</span>
              {capIsEstimate && <span className="text-muted-foreground"> (estimate)</span>}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            {md.price_basis === 'live' ? 'Quote' : 'Last close'} {formatDate(md.as_of)}
            {md.year_low !== null && md.year_high !== null && (
              <> · 52-week {formatValue(md.year_low, '')} to {formatValue(md.year_high, '')}</>
            )}
          </p>
        </header>

        {report.stale_warning.length > 0 && (
          <details role="status" className="group mt-3 rounded-md border border-yellow-300 bg-yellow-50 text-sm text-yellow-900 dark:border-yellow-700 dark:bg-yellow-950 dark:text-yellow-100">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-3 font-medium">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
              Some data may be stale ({report.stale_warning.length})
              <span className="ml-auto text-xs font-normal underline group-open:hidden">Details</span>
            </summary>
            <ul className="list-disc space-y-1 px-3 pb-3 pl-8">
              {report.stale_warning.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </details>
        )}
        {warnings.length > 0 && (
          <div className="mt-3 rounded-md border p-3 text-xs text-muted-foreground">
            {warnings.map((w, i) => (
              <p key={i}>{w}</p>
            ))}
          </div>
        )}

        <section className="mt-4" aria-label="Thesis">
          <p className="text-[17px] font-medium leading-snug">{summary.one_line_thesis.text}</p>
          <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
            <TagBadge tag={summary.one_line_thesis.tag} />
            {summary.one_line_thesis.period && <span>{summary.one_line_thesis.period}</span>}
          </div>
        </section>

        <section className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3" aria-label="Key numbers">
          {tiles.map((k) => (
            <div key={k.id} className="rounded-lg border p-3">
              <div className="text-[11px] leading-tight text-muted-foreground">{k.label}</div>
              <div className="mt-1 text-lg font-semibold tabular-nums">{formatValue(k.value, k.unit)}</div>
              <div className="mt-1 flex items-center justify-between gap-1 text-[11px] text-muted-foreground">
                <span className="truncate">{k.period}</span>
                <TagBadge tag={k.tag} className="px-1.5" />
              </div>
            </div>
          ))}
        </section>

        <section className="mt-4" aria-label="Top risks">
          <h2 className="text-sm font-semibold">Top risks</h2>
          <ClaimList claims={summary.top_risks.slice(0, 3)} />
        </section>
        <section className="mt-2" aria-label="What would change the thesis">
          <h2 className="text-sm font-semibold">What would change the thesis</h2>
          <ClaimList claims={summary.what_would_change_the_thesis} />
        </section>
        <p className="mt-2 text-xs text-muted-foreground">{report.disclaimer}</p>

        {/* CHARTS */}
        <section className="mt-6" aria-label="Charts">
          <ReportCharts charts={report.charts} />
        </section>

        {/* EXPANDABLE SECTIONS */}
        <div className="mt-6 border-t">
          {summary.key_numbers.length > tiles.length && (
            <Section title="More numbers" count={summary.key_numbers.length}>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <tbody>
                    {summary.key_numbers.map((k) => (
                      <tr key={k.id} className="border-t align-top first:border-t-0">
                        <td className="py-2 pr-2">
                          {k.label}
                          <div className="text-xs text-muted-foreground">{k.period}</div>
                        </td>
                        <td className="py-2 pr-2 text-right font-medium tabular-nums">{formatValue(k.value, k.unit)}</td>
                        <td className="py-2 text-right">
                          <TagBadge tag={k.tag} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>
          )}

          <Section title="Financials">
            {val && (
              <div className="mb-2 rounded-md bg-muted p-3 text-sm">
                <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
                  Valuation snapshot, {formatDate(val.as_of)} <TagBadge tag={val.tag} />
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 tabular-nums">
                  <span>P/E {formatValue(val.pe, 'x')}</span>
                  <span>P/B {formatValue(val.pb, 'x')}</span>
                  <span>EPS (TTM) {formatValue(val.eps_ttm, 'INR')}</span>
                  <span>Mkt cap {formatValue(val.market_cap_cr, 'INR crore')}</span>
                </div>
                {val.eps_basis && <div className="mt-1 text-xs text-muted-foreground">EPS basis: {val.eps_basis}</div>}
              </div>
            )}
            {md.notes.length > 0 && (
              <>
                <SubHeading>Market data notes</SubHeading>
                <ClaimList claims={md.notes} />
              </>
            )}
            <ClaimGroups groups={report.sections.financials} labels={FIN_LABELS} />
          </Section>

          <Section title="Business story">
            <ClaimGroups groups={report.sections.business_story} labels={BIZ_LABELS} />
          </Section>

          <Section title="Catalysts and risks" count={cr.catalysts.length + cr.risks.length}>
            <SubHeading>Catalysts</SubHeading>
            <div className="divide-y">
              {cr.catalysts.map((c) => (
                <div key={c.claim.id}>
                  <ClaimItem claim={c.claim} />
                  <div className="-mt-1 mb-2 flex flex-wrap gap-2 text-muted-foreground">
                    <Level name="Timeline" value={c.timeline} />
                    <Level name="Impact" value={c.impact} />
                  </div>
                </div>
              ))}
            </div>
            <SubHeading>Risks</SubHeading>
            <div className="divide-y">
              {cr.risks.map((r) => (
                <div key={r.claim.id}>
                  <ClaimItem claim={r.claim} />
                  <div className="-mt-1 mb-2 flex flex-wrap gap-2 text-muted-foreground">
                    <Level name="Likelihood" value={r.likelihood} />
                    <Level name="Impact" value={r.impact} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Likelihood and impact are the report's own estimates.</p>
          </Section>

          <Section title="Scenarios">
            <p className="mb-3 text-xs text-muted-foreground">Illustrative, not predictions. No price targets.</p>
            <div className="grid gap-3">
              {(['bull', 'base', 'bear'] as const).map((k) => (
                <div key={k} className="rounded-lg border p-3">
                  <h3 className="text-sm font-semibold capitalize">{k} case</h3>
                  <ClaimItem claim={scenarios[k].narrative} />
                  <SubHeading>Assumptions</SubHeading>
                  <ClaimList claims={scenarios[k].assumptions} />
                </div>
              ))}
            </div>
          </Section>

          {report.conflicts.length > 0 && (
            <Section title="Source conflicts" count={report.conflicts.length}>
              <ul className="divide-y text-sm">
                {report.conflicts.map((c, i) => (
                  <li key={i} className="py-2">
                    <div className="font-medium">{c.field}</div>
                    <div>
                      Used <span className="tabular-nums">{String(c.used.value)}</span>{' '}
                      <span className="text-muted-foreground">({c.used.source_id})</span>
                    </div>
                    {c.ignored.length > 0 && (
                      <div className="text-muted-foreground">
                        Not used:{' '}
                        {c.ignored.map((g, j) => (
                          <span key={j}>
                            {j > 0 && ', '}
                            {String(g.value)} ({g.source_id})
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="text-xs text-muted-foreground">{c.reason}</div>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {(report.data_gaps.length > 0 || report.access_log.length > 0) && (
            <Section title="Data gaps and sources not reached" count={report.data_gaps.length + report.access_log.length}>
              {report.data_gaps.length > 0 && (
                <>
                  <SubHeading>Data not available</SubHeading>
                  <ul className="divide-y text-sm">
                    {report.data_gaps.map((g, i) => (
                      <li key={i} className="py-2">
                        {g.item}
                        <div className="text-xs text-muted-foreground">Searched: {g.searched.join(', ')}</div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {report.access_log.length > 0 && (
                <>
                  <SubHeading>Where the report looked</SubHeading>
                  <ul className="divide-y text-sm">
                    {report.access_log.map((a, i) => (
                      <li key={i} className="py-2">
                        <span className="font-medium">{a.place}:</span> {a.result}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Section>
          )}
        </div>

        {/* SOURCES */}
        <section className="mt-6" aria-label="Sources">
          <h2 className="text-sm font-semibold">Sources</h2>
          <ol className="mt-2 space-y-2 text-sm">
            {report.sources.map((s) => {
              const url = safeUrl(s.url)
              return (
                <li key={s.id} className="flex gap-2">
                  <span className="w-20 shrink-0 font-mono text-xs leading-5 text-muted-foreground">{s.id}</span>
                  <span>
                    {url ? (
                      <a href={url} target="_blank" rel="noopener noreferrer" className="inline-block min-h-11 py-2.5 underline underline-offset-2">
                        {s.title}
                      </a>
                    ) : (
                      s.title
                    )}
                    <span className="block text-xs text-muted-foreground">
                      {s.type.replace(/_/g, ' ')}
                      {s.publish_date && ` · ${formatDate(s.publish_date)}`}
                    </span>
                  </span>
                </li>
              )
            })}
          </ol>
          <div className="mt-4 flex flex-wrap gap-2">
            {TAG_LEGEND.map(([t]) => (
              <TagBadge key={t} tag={t} />
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Report generated {formatDate(report.generated_at)} · schema {report.schema_version}
            {report.prompt_version && ` · prompt ${report.prompt_version}`}
          </p>
        </section>
      </article>
    </ReportContext.Provider>
  )
}
