import index from './reports/index.json'
import { parseReport, type Report } from '@/schema/report'

/** Every report JSON in src/data/reports/ (except index.json), bundled at build time. */
const files = import.meta.glob<unknown>(['./reports/*.json', '!./reports/index.json'], {
  eager: true,
  import: 'default',
})

export type StockEntry =
  | { status: 'ready'; symbol: string; file: string; name: string; sector: string; report: Report; warnings: string[] }
  | { status: 'invalid'; symbol: string; file: string; name: string; sector: string; error: string }
  | { status: 'pending'; symbol: string; file: string; name: string; sector: string }

function build(): StockEntry[] {
  return index.stocks.map((s) => {
    const raw = files[`./reports/${s.file}`]
    if (raw === undefined) return { ...s, status: 'pending' as const }
    const r = parseReport(raw)
    if (!r.ok) return { ...s, status: 'invalid' as const, error: r.error }
    return {
      ...s,
      name: r.report.company.name,
      sector: r.report.company.sector,
      status: 'ready' as const,
      report: r.report,
      warnings: r.warnings,
    }
  })
}

export const STOCKS: StockEntry[] = build()

export function findStock(symbol: string | undefined): StockEntry | undefined {
  if (!symbol) return undefined
  const s = symbol.toUpperCase().replace(/\.(NS|BO)$/, '')
  return STOCKS.find((x) => x.symbol === s)
}
