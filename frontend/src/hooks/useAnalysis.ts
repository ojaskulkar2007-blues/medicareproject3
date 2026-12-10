import { useContext } from 'react'
import { AnalysisContext, type AnalysisContextValue } from '@/context/contextObjects'

export function useAnalysis(): AnalysisContextValue {
  const ctx = useContext(AnalysisContext)
  if (!ctx) throw new Error('useAnalysis must be used inside AnalysisProvider')
  return ctx
}
