import { createContext, useContext } from 'react'
import type { Report } from '@/schema/report'

export type SourceInfo = Report['sources'][number]

export interface ReportCtx {
  sources: Map<string, SourceInfo>
  onReportClaim?: (claimId: string, claimText: string) => void
  readOnly: boolean
}

export const ReportContext = createContext<ReportCtx>({ sources: new Map(), readOnly: true })
export const useReportCtx = () => useContext(ReportContext)
