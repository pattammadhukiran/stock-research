import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'

/** Expandable section, collapsed by default. */
export function Section({ title, count, children, defaultOpen = false }: { title: string; count?: number; children: ReactNode; defaultOpen?: boolean }) {
  return (
    <Collapsible defaultOpen={defaultOpen} className="border-b">
      <CollapsibleTrigger className="group flex min-h-12 w-full items-center justify-between py-3 text-left font-semibold">
        <span>
          {title}
          {count !== undefined && <span className="ml-2 text-sm font-normal text-muted-foreground">{count}</span>}
        </span>
        <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-data-[state=open]:rotate-180" aria-hidden />
      </CollapsibleTrigger>
      <CollapsibleContent className="pb-4">{children}</CollapsibleContent>
    </Collapsible>
  )
}

export function SubHeading({ children }: { children: ReactNode }) {
  return <h4 className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground first:mt-1">{children}</h4>
}
