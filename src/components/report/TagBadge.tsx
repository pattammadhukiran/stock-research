import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { Tag } from '@/schema/report'

const STYLE: Record<Tag, { label: string; cls: string }> = {
  from_filing: { label: 'Filing', cls: 'border-transparent bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200' },
  from_news: { label: 'News', cls: 'border-transparent bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200' },
  from_aggregator: { label: 'Aggregator', cls: 'border-transparent bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-200' },
  estimate: { label: 'Estimate', cls: 'border-transparent bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200' },
  not_verified: { label: 'Not verified', cls: 'border-transparent bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200' },
  data_not_available: { label: 'Data not available', cls: 'border-neutral-400 bg-transparent text-neutral-600 dark:text-neutral-300' },
}

export function TagBadge({ tag, className }: { tag: Tag; className?: string }) {
  const s = STYLE[tag]
  return <Badge className={cn(s.cls, className)}>{s.label}</Badge>
}

export const TAG_LEGEND = Object.entries(STYLE) as [Tag, { label: string; cls: string }][]
