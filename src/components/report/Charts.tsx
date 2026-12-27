import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Report } from '@/schema/report'

type Charts = Report['charts']
type Row = Record<string, string | number | null | undefined>

const axisProps = { tick: { fill: 'var(--axis-text)', fontSize: 11 }, tickLine: false, axisLine: { stroke: 'var(--grid)' } }
const tooltipProps = {
  contentStyle: {
    background: 'hsl(var(--card))',
    border: '1px solid hsl(var(--border))',
    borderRadius: 8,
    color: 'hsl(var(--foreground))',
    fontSize: 12,
  },
  labelStyle: { color: 'hsl(var(--foreground))', fontWeight: 600 },
  itemStyle: { color: 'hsl(var(--foreground))' },
  cursor: { fill: 'hsl(var(--muted))', stroke: 'var(--grid)' },
}
/** HTML legend in series order (identity never by colour alone: each swatch has its name). */
function SeriesLegend({ series }: { series: { label: string }[] }) {
  return (
    <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs">
      {series.map((s, i) => (
        <li key={s.label} className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: `var(--s${i + 1})` }} aria-hidden />
          {s.label}
        </li>
      ))}
    </ul>
  )
}

/** Drop rows where every series value is null. */
function clean(rows: Row[], keys: string[]): Row[] {
  return rows.filter((r) => keys.some((k) => typeof r[k] === 'number'))
}

function ChartCard({ title, rows, cols, legend, children }: { title: string; rows: Row[]; cols: { key: string; label: string; unit: string }[]; legend?: { label: string }[]; children: React.ReactNode }) {
  const [table, setTable] = useState(false)
  return (
    <figure className="rounded-lg border p-3">
      <div className="flex items-center justify-between">
        <figcaption className="text-sm font-semibold">{title}</figcaption>
        <button type="button" onClick={() => setTable((t) => !t)} className="min-h-11 px-2 text-xs text-muted-foreground underline underline-offset-2">
          {table ? 'Show chart' : 'Show table'}
        </button>
      </div>
      {table ? (
        <div className="max-h-64 overflow-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="py-1 pr-2 font-medium">Period</th>
                {cols.map((c) => (
                  <th key={c.key} className="py-1 pr-2 text-right font-medium">
                    {c.label}
                    {c.unit && ` (${c.unit})`}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={String(r.period)} className="border-t">
                  <td className="py-1 pr-2">{r.period}</td>
                  {cols.map((c) => (
                    <td key={c.key} className="py-1 pr-2 text-right tabular-nums">
                      {typeof r[c.key] === 'number' ? (r[c.key] as number).toLocaleString('en-IN') : 'n/a'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div className="h-48">{children}</div>
          {legend && legend.length > 1 && <SeriesLegend series={legend} />}
        </>
      )}
    </figure>
  )
}

export function ReportCharts({ charts }: { charts: Charts }) {
  const revenue = clean(charts.revenue, ['value'])
  const revUnit = charts.revenue.find((r) => r.unit)?.unit ?? ''
  const bank = clean(charts.margins_bank, ['nim_assets', 'nim_earning_assets'])
  const ops = clean(charts.margins_operating, ['ebitda_margin', 'pat_margin'])
  const isBank = bank.length > 0
  const margins = isBank ? bank : ops
  const marginSeries = isBank
    ? [
        { key: 'nim_assets', label: 'NIM on total assets' },
        { key: 'nim_earning_assets', label: 'NIM on earning assets' },
      ]
    : [
        { key: 'ebitda_margin', label: 'EBITDA margin' },
        { key: 'pat_margin', label: 'PAT margin' },
      ]
  const shSeries = [
    { key: 'promoter', label: 'Promoter' },
    { key: 'fii', label: 'FII' },
    { key: 'dii', label: 'DII' },
    { key: 'public', label: 'Public' },
    { key: 'other', label: 'Other' },
  ].filter((s) => charts.shareholding.some((r) => typeof (r as Row)[s.key] === 'number'))
  const shareholding = clean(charts.shareholding as Row[], shSeries.map((s) => s.key))

  if (!revenue.length && !margins.length && !shareholding.length) return null
  const margin = { top: 8, right: 8, bottom: 0, left: -12 }

  return (
    <div className="grid gap-3">
      {revenue.length > 0 && (
        <ChartCard title={`Revenue${revUnit ? ` (${revUnit})` : ''}`} rows={revenue} cols={[{ key: 'value', label: 'Revenue', unit: revUnit }]}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenue} margin={margin}>
              <CartesianGrid vertical={false} stroke="var(--grid)" />
              <XAxis dataKey="period" {...axisProps} interval="preserveStartEnd" minTickGap={16} />
              <YAxis {...axisProps} width={52} tickFormatter={(v: number) => v.toLocaleString('en-IN')} />
              <Tooltip {...tooltipProps} formatter={(v) => [Number(v).toLocaleString('en-IN'), 'Revenue']} />
              <Bar dataKey="value" name="Revenue" fill="var(--s1)" radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}
      {margins.length > 0 && (
        <ChartCard title="Margins (%)" rows={margins} cols={marginSeries.map((s) => ({ ...s, unit: '%' }))} legend={marginSeries}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={margins} margin={margin}>
              <CartesianGrid vertical={false} stroke="var(--grid)" />
              <XAxis dataKey="period" {...axisProps} interval="preserveStartEnd" minTickGap={16} />
              <YAxis {...axisProps} width={52} tickFormatter={(v: number) => `${v}%`} />
              <Tooltip {...tooltipProps} formatter={(v, n) => [`${v}%`, n]} />
              {marginSeries.map((s, i) => (
                <Line
                  key={s.key}
                  dataKey={s.key}
                  name={s.label}
                  stroke={`var(--s${i + 1})`}
                  strokeWidth={2}
                  dot={{ r: 3, strokeWidth: 0, fill: `var(--s${i + 1})` }}
                  activeDot={{ r: 5, stroke: 'var(--chart-surface)', strokeWidth: 2 }}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      )}
      {shareholding.length > 0 && (
        <ChartCard title="Shareholding (%)" rows={shareholding} cols={shSeries.map((s) => ({ ...s, unit: '%' }))} legend={shSeries}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={shareholding} margin={margin}>
              <CartesianGrid vertical={false} stroke="var(--grid)" />
              <XAxis dataKey="period" {...axisProps} interval="preserveStartEnd" minTickGap={16} />
              <YAxis {...axisProps} width={52} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} allowDataOverflow tickFormatter={(v: number) => `${v}%`} />
              <Tooltip {...tooltipProps} formatter={(v, n) => [`${v}%`, n]} />
              {shSeries.map((s, i) => (
                <Bar
                  key={s.key}
                  dataKey={s.key}
                  name={s.label}
                  stackId="sh"
                  fill={`var(--s${i + 1})`}
                  stroke="var(--chart-surface)"
                  strokeWidth={1}
                  maxBarSize={22}
                  radius={i === shSeries.length - 1 ? [4, 4, 0, 0] : 0}
                  isAnimationActive={false}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}
    </div>
  )
}
