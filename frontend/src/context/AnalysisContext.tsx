import {
  useCallback,
  useState,
  type ReactNode,
} from 'react'
import { AnalysisContext } from '@/context/contextObjects'
import type { PredictionContextInput, PredictionResponse } from '@/types'

const RESULT_STORAGE_KEY = 'medicare_last_prediction'

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [lastResult, setLastResult] = useState<PredictionResponse | null>(() => {
    try {
      const raw = sessionStorage.getItem(RESULT_STORAGE_KEY)
      return raw ? (JSON.parse(raw) as PredictionResponse) : null
    } catch {
      return null
    }
  })

  const [lastSelectedSymptoms, setLastSelectedSymptoms] = useState<string[]>(() => {
    try {
      const raw = sessionStorage.getItem(RESULT_STORAGE_KEY)
      if (!raw) return []
      const parsed = JSON.parse(raw) as PredictionResponse
      return parsed.validated_symptoms ?? []
    } catch {
      return []
    }
  })

  const [lastContext, setLastContext] = useState<PredictionContextInput>({
    severity: 'moderate',
    duration: '1-3 days',
    frequency: 'Intermittent',
    emergency_region: 'IN',
  })

  const saveResult = useCallback(
    (
      result: PredictionResponse,
      selectedSymptoms: string[],
      context: PredictionContextInput,
    ) => {
      setLastResult(result)
      setLastSelectedSymptoms(selectedSymptoms)
      setLastContext(context)
      try {
        sessionStorage.setItem(RESULT_STORAGE_KEY, JSON.stringify(result))
      } catch {
        // Ignore storage quota errors gracefully
      }
    },
    [],
  )

  const clearResult = useCallback(() => {
    setLastResult(null)
    setLastSelectedSymptoms([])
    try {
      sessionStorage.removeItem(RESULT_STORAGE_KEY)
    } catch {
      // Ignore
    }
  }, [])

  return (
    <AnalysisContext.Provider
      value={{
        lastResult,
        lastSelectedSymptoms,
        lastContext,
        saveResult,
        clearResult,
      }}
    >
      {children}
    </AnalysisContext.Provider>
  )
}
