import { describe, expect, it } from 'vitest'
import paradeep from '@/data/reports/paradeep.json'
import { allClaims, parseReport } from '@/schema/report'
import { formatValue, safeUrl } from '@/lib/format'
import { STOCKS, findStock } from '@/data/reports'

describe('report schema v1.2', () => {
  it('accepts the Paradeep report with no warnings', () => {
    const r = parseReport(paradeep)
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.warnings).toEqual([])
      expect(r.report.summary.key_numbers.filter((k) => k.highlight)).toHaveLength(6)
      expect(new Set(allClaims(r.report).map((c) => c.id)).size).toBe(allClaims(r.report).length)
    }
  })

  it('rejects a bad file and names the first failing path', () => {
    const bad = structuredClone(paradeep) as Record<string, any>
    bad.summary.top_risks[1].tag = 'rumour'
    const r = parseReport(bad)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error).toMatch(/^summary\.top_risks\.1\.tag/)
  })

  it('warns on unknown source ids and an old schema version', () => {
    const odd = structuredClone(paradeep) as Record<string, any>
    odd.schema_version = '1.1'
    odd.summary.top_risks[0].source_ids = ['nope']
    const r = parseReport(odd)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.warnings.join(' ')).toMatch(/1\.1.*nope|nope.*1\.1/s)
  })
})

describe('data index', () => {
  it('loads Paradeep and shows the two missing reports as pending', () => {
    expect(findStock('PARADEEP.NS')?.status).toBe('ready')
    expect(STOCKS.filter((s) => s.status === 'pending').map((s) => s.symbol).sort()).toEqual(['COHANCE', 'HDFCBANK'])
  })
})

describe('safety and formatting', () => {
  it('only lets http(s) links through', () => {
    expect(safeUrl('javascript:alert(1)')).toBeNull()
    expect(safeUrl('data:text/html,hi')).toBeNull()
    expect(safeUrl('https://www.nseindia.com/x')).toBe('https://www.nseindia.com/x')
  })
  it('formats by unit with Indian grouping', () => {
    expect(formatValue(21826.3, 'INR crore')).toBe('21,826.3 cr')
    expect(formatValue(1014488, 'tonnes')).toBe('10.14 lakh t')
    expect(formatValue(null, '%')).toBe('n/a')
    expect(formatValue(17.7, 'x')).toBe('17.7x')
  })
})
