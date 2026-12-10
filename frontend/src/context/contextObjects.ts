import { createContext } from 'react'
import type {
  AuthUser,
  EmergencyRegionCode,
  PredictionContextInput,
  PredictionResponse,
} from '@/types'

export interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  emergencyRegion: EmergencyRegionCode
  setEmergencyRegion: (region: EmergencyRegionCode) => void
  refreshUser: () => Promise<void>
  login: (email: string, password: string) => Promise<AuthUser>
  register: (payload: {
    email: string
    full_name: string
    password: string
    preferred_emergency_region: EmergencyRegionCode
  }) => Promise<AuthUser>
  logout: () => Promise<void>
  setUser: (user: AuthUser | null) => void
}

export interface AnalysisContextValue {
  lastResult: PredictionResponse | null
  lastSelectedSymptoms: string[]
  lastContext: PredictionContextInput
  saveResult: (
    result: PredictionResponse,
    selectedSymptoms: string[],
    context: PredictionContextInput,
  ) => void
  clearResult: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
export const AnalysisContext = createContext<AnalysisContextValue | null>(null)
