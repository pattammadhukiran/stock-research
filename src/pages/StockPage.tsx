import { ArrowLeft } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ReportView } from '@/components/report/ReportView'
import { findStock } from '@/data/reports'

export function StockPage() {
  const { ticker } = useParams()
  const s = findStock(ticker)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [ticker])

  return (
    <div>
      <div className="mx-auto max-w-2xl px-2 pt-2">
        <Link to="/" className="inline-flex min-h-11 items-center gap-1 px-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Watchlist
        </Link>
      </div>
      {!s && <Message title="Stock not found">No report for "{ticker}".</Message>}
      {s?.status === 'pending' && (
        <Message title={s.name}>
          Report not added yet. Put {s.file} in src/data/reports/ and rebuild.
        </Message>
      )}
      {s?.status === 'invalid' && (
        <Message title={s.name}>
          {s.file} did not pass the schema check: {s.error}
        </Message>
      )}
      {s?.status === 'ready' && <ReportView report={s.report} warnings={s.warnings} />}
    </div>
  )
}

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="mt-2 text-muted-foreground">{children}</p>
    </div>
  )
}
