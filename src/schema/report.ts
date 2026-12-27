/**
 * Report schema v1.2 (report-generation prompt v1.1 + the v1.2 add-on in the
 * prompt review, Part F). This zod schema is the single source of truth:
 * `npm run schema` writes src/schema/report.schema.json from it, and the
 * TypeScript types below are inferred from it.
 */
import { z } from 'zod'

export const SCHEMA_VERSION = '1.2'

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'expected YYYY-MM-DD')
const num = z.number().nullable()

export const TAGS = [
  'from_filing',
  'from_news',
  'from_aggregator',
  'estimate',
  'not_verified',
  'data_not_available',
] as const
export const Tag = z.enum(TAGS)

export const SOURCE_TYPES = [
  'filing',
  'presentation',
  'concall',
  'news',
  'government',
  'industry_report',
  'rating_report',
  'broker_report',
  'aggregator',
  'market_data',
  'other',
] as const

export const Claim = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  source_ids: z.array(z.string()),
  tag: Tag,
  period: z.string().nullable(),
  as_of: isoDate,
})

export const KeyNumber = z.object({
  id: z.string().min(1),
  label: z.string(),
  value: z.number(),
  unit: z.string(),
  period: z.string(),
  tag: Tag,
  source_ids: z.array(z.string()),
  highlight: z.boolean().optional().default(false),
})

const Level = z.enum(['low', 'medium', 'high'])
const Scenario = z.object({ narrative: Claim, assumptions: z.array(Claim) })
const ClaimGroup = z.record(z.string(), z.array(Claim))
const ConflictValue = z.object({ value: z.union([z.number(), z.string(), z.null()]), source_id: z.string() })

export const Report = z.object({
  schema_version: z.string(),
  prompt_version: z.string().optional(),
  generated_at: isoDate,
  company: z.object({ name: z.string(), ticker: z.string(), sector: z.string(), as_of: isoDate }),
  market_data: z.object({
    price: num,
    market_cap_cr: num,
    pe: num,
    year_high: num,
    year_low: num,
    change_pct: num,
    currency: z.string(),
    as_of: isoDate,
    price_basis: z.enum(['last close', 'live']).optional(),
    source_ids: z.array(z.string()),
    tag: Tag,
    notes: z.array(Claim).optional().default([]),
  }),
  valuation: z
    .object({
      price: num,
      eps_ttm: num,
      eps_basis: z.enum(['consolidated basic', 'standalone basic']).nullable(),
      pe: num,
      shares_cr: num,
      market_cap_cr: num,
      book_value_cr: num,
      pb: num,
      as_of: isoDate,
      source_ids: z.array(z.string()),
      tag: Tag,
    })
    .nullable()
    .optional(),
  summary: z.object({
    one_line_thesis: Claim,
    key_numbers: z.array(KeyNumber),
    top_risks: z.array(Claim),
    what_would_change_the_thesis: z.array(Claim),
  }),
  sections: z.object({
    financials: ClaimGroup,
    business_story: ClaimGroup,
    catalysts_and_risks: z.object({
      catalysts: z.array(z.object({ claim: Claim, timeline: z.string(), impact: Level })),
      risks: z.array(z.object({ claim: Claim, likelihood: Level, impact: Level })),
    }),
    scenarios: z.object({ bull: Scenario, base: Scenario, bear: Scenario }),
  }),
  charts: z
    .object({
      revenue: z.array(z.object({ period: z.string(), value: num, unit: z.string().optional() })).default([]),
      margins_operating: z
        .array(z.object({ period: z.string(), ebitda_margin: num, pat_margin: num }))
        .default([]),
      margins_bank: z
        .array(z.object({ period: z.string(), nim_assets: num, nim_earning_assets: num }))
        .default([]),
      shareholding: z
        .array(
          z.object({
            period: z.string(),
            promoter: num,
            fii: num,
            dii: num,
            public: num,
            other: num.optional(),
          }),
        )
        .default([]),
    })
    .default({ revenue: [], margins_operating: [], margins_bank: [], shareholding: [] }),
  conflicts: z
    .array(z.object({ field: z.string(), used: ConflictValue, ignored: z.array(ConflictValue), reason: z.string() }))
    .default([]),
  data_gaps: z.array(z.object({ item: z.string(), searched: z.array(z.string()) })).default([]),
  access_log: z.array(z.object({ place: z.string(), result: z.string() })).default([]),
  sources: z.array(
    z.object({
      id: z.string(),
      type: z.enum(SOURCE_TYPES),
      title: z.string(),
      url: z.string().nullable(),
      publish_date: isoDate.nullable(),
    }),
  ),
  stale_warning: z.array(z.string()).default([]),
  disclaimer: z.string(),
})

export type Report = z.infer<typeof Report>
export type Claim = z.infer<typeof Claim>
export type KeyNumber = z.infer<typeof KeyNumber>
export type Tag = z.infer<typeof Tag>

export type ParseResult =
  | { ok: true; report: Report; warnings: string[] }
  | { ok: false; error: string }

/** Validate raw JSON. Returns the first failing path on error, plus soft warnings on success. */
export function parseReport(raw: unknown): ParseResult {
  const r = Report.safeParse(raw)
  if (!r.success) {
    const issue = r.error.issues[0]
    const path = issue.path.length ? issue.path.join('.') : '(root)'
    return { ok: false, error: `${path}: ${issue.message}` }
  }
  const report = r.data
  const warnings: string[] = []
  if (report.schema_version !== SCHEMA_VERSION) {
    warnings.push(`Report uses schema ${report.schema_version}; this app expects ${SCHEMA_VERSION}.`)
  }
  const known = new Set(report.sources.map((s) => s.id))
  const missing = new Set<string>()
  for (const c of allClaims(report)) for (const id of c.source_ids) if (!known.has(id)) missing.add(id)
  for (const k of report.summary.key_numbers) for (const id of k.source_ids) if (!known.has(id)) missing.add(id)
  if (missing.size) warnings.push(`Source ids not in the sources list: ${[...missing].join(', ')}`)
  const ids = new Map<string, number>()
  for (const c of allClaims(report)) ids.set(c.id, (ids.get(c.id) ?? 0) + 1)
  const dupes = [...ids].filter(([, n]) => n > 1).map(([id]) => id)
  if (dupes.length) warnings.push(`Duplicate claim ids: ${dupes.join(', ')}`)
  return { ok: true, report, warnings }
}

export function allClaims(r: Report): Claim[] {
  const out: Claim[] = [...r.market_data.notes, r.summary.one_line_thesis, ...r.summary.top_risks, ...r.summary.what_would_change_the_thesis]
  for (const g of [r.sections.financials, r.sections.business_story]) for (const list of Object.values(g)) out.push(...list)
  out.push(...r.sections.catalysts_and_risks.catalysts.map((c) => c.claim))
  out.push(...r.sections.catalysts_and_risks.risks.map((c) => c.claim))
  for (const s of Object.values(r.sections.scenarios)) out.push(s.narrative, ...s.assumptions)
  return out
}
