import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { STOCKS, type StockEntry } from '@/data/reports'
import { formatDate, formatValue } from '@/lib/format'

function matches(s: StockEntry, q: string) {
  const t = q.trim().toLowerCase()
  if (!t) return false
  return s.symbol.toLowerCase().includes(t) || s.name.toLowerCase().includes(t)
}

export function Home() {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const navigate = useNavigate()
  const results = useMemo(() => STOCKS.filter((s) => matches(s, q)).slice(0, 8), [q])

  return (
    <div className="mx-auto max-w-2xl px-4 pb-10 pt-4">
      <div className="relative">
        <label htmlFor="search" className="sr-only">
          Search by name or ticker
        </label>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          id="search"
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls="search-results"
          aria-autocomplete="list"
          autoComplete="off"
          placeholder="Search by name or ticker"
          className="pl-9"
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setActive(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') setActive((a) => Math.min(a + 1, results.length - 1))
            if (e.key === 'ArrowUp') setActive((a) => Math.max(a - 1, 0))
            if (e.key === 'Enter' && results[active]) navigate(`/stock/${results[active].symbol}`)
            if (e.key === 'Escape') setQ('')
          }}
        />
        {results.length > 0 && (
          <ul id="search-results" role="listbox" className="absolute z-10 mt-1 w-full overflow-hidden rounded-md border bg-card shadow-lg">
            {results.map((s, i) => (
              <li key={s.symbol} role="option" aria-selected={i === active}>
                <Link
                  to={`/stock/${s.symbol}`}
                  className={`flex min-h-11 items-center justify-between px-3 py-2 text-sm ${i === active ? 'bg-accent' : ''}`}
                >
                  <span>
                    {s.name} <span className="text-muted-foreground">{s.symbol}</span>
                  </span>
                  {s.status !== 'ready' && <span className="text-xs text-muted-foreground">{s.status === 'pending' ? 'Not added yet' : 'File error'}</span>}
                </Link>
              </li>
            ))}
          </ul>
        )}
        {q.trim() && results.length === 0 && <p className="mt-2 text-sm text-muted-foreground">No stock matches "{q}".</p>}
      </div>

      <h2 className="mt-6 text-sm font-semibold">Watchlist</h2>
      <div className="mt-2 grid gap-3">
        {STOCKS.map((s) => (
          <WatchCard key={s.symbol} s={s} />
        ))}
      </div>
    </div>
  )
}

function WatchCard({ s }: { s: StockEntry }) {
  if (s.status === 'pending') {
    return (
      <Card className="border-dashed">
        <CardContent>
          <div className="font-semibold">{s.name}</div>
          <div className="text-xs text-muted-foreground">
            {s.symbol} · {s.sector}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Report not added yet. Put <code className="rounded bg-muted px-1">{s.file}</code> in src/data/reports/ and rebuild.
          </p>
        </CardContent>
      </Card>
    )
  }
  if (s.status === 'invalid') {
    return (
      <Card className="border-red-300 dark:border-red-800">
        <CardContent>
          <div className="font-semibold">{s.name}</div>
          <p className="mt-2 text-sm text-red-700 dark:text-red-400">
            {s.file} did not pass the schema check: {s.error}
          </p>
        </CardContent>
      </Card>
    )
  }
  const r = s.report
  const md = r.market_data
  return (
    <Link to={`/stock/${s.symbol}`} className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <Card className="transition-colors hover:bg-accent/50">
        <CardContent>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-semibold">{r.company.name}</div>
              <div className="text-xs text-muted-foreground">
                {r.company.ticker} · {r.company.sector}
              </div>
            </div>
            <div className="shrink-0 text-right">
              <div className="whitespace-nowrap font-semibold tabular-nums">{formatValue(md.price, md.currency)}</div>
              <div className="whitespace-nowrap text-[11px] text-muted-foreground">
                {md.price_basis === 'live' ? 'quote' : 'last close'} {formatDate(md.as_of)}
              </div>
            </div>
          </div>
          <p className="mt-2 line-clamp-3 text-sm">{r.summary.one_line_thesis.text}</p>
        </CardContent>
      </Card>
    </Link>
  )
}
