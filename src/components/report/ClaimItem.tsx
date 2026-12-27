import { ExternalLink, Flag } from 'lucide-react'
import type { Claim } from '@/schema/report'
import { formatDate, safeUrl } from '@/lib/format'
import { cn } from '@/lib/utils'
import { TagBadge } from './TagBadge'
import { useReportCtx } from './context'

/** One claim: text (always rendered as plain text), tag badge, period/date and one link per source. */
export function ClaimItem({ claim, className }: { claim: Claim; className?: string }) {
  const { sources, onReportClaim, readOnly } = useReportCtx()
  const unverified = claim.tag === 'not_verified'
  return (
    <div className={cn('py-2', className)}>
      <p className={cn('text-[15px] leading-relaxed', unverified && 'italic text-muted-foreground')}>
        {unverified && <span className="not-italic font-medium text-foreground">Not verified: </span>}
        {claim.text}
      </p>
      <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
        <TagBadge tag={claim.tag} />
        {claim.period && <span>{claim.period} ·</span>}
        <span title="as of">{formatDate(claim.as_of)}</span>
        {claim.source_ids.map((id) => {
          const s = sources.get(id)
          const url = safeUrl(s?.url)
          const title = s?.title ?? `Unknown source ${id}`
          return url ? (
            <a
              key={id}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              title={title}
              className="inline-flex min-h-11 items-center gap-0.5 rounded px-1 underline underline-offset-2 hover:text-foreground"
            >
              {id}
              <ExternalLink className="h-3 w-3" aria-hidden />
            </a>
          ) : (
            <span key={id} title={title} className="rounded px-1">
              {id}
            </span>
          )
        })}
        {!readOnly && onReportClaim && (
          <button
            type="button"
            onClick={() => onReportClaim(claim.id, claim.text)}
            className="inline-flex min-h-11 items-center gap-1 rounded px-1 hover:text-foreground"
          >
            <Flag className="h-3 w-3" aria-hidden /> Report an error
          </button>
        )}
      </div>
    </div>
  )
}

export function ClaimList({ claims }: { claims: Claim[] }) {
  if (!claims.length) return <p className="py-2 text-sm text-muted-foreground">Nothing in this report.</p>
  return (
    <div className="divide-y">
      {claims.map((c) => (
        <ClaimItem key={c.id} claim={c} />
      ))}
    </div>
  )
}
