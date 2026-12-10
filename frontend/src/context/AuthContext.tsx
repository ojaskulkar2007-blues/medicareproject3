import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { AuthContext } from '@/context/contextObjects'
import { api } from '@/services/api'
import type { AuthUser, EmergencyRegionCode } from '@/types'

const REGION_STORAGE_KEY = 'medicare_emergency_region'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [emergencyRegion, setEmergencyRegionState] = useState<EmergencyRegionCode>(() => {
    const saved = localStorage.getItem(REGION_STORAGE_KEY)
    if (saved === 'IN' || saved === 'US' || saved === 'UK' || saved === 'EU' || saved === 'AU') {
      return saved
    }
    return 'IN'
  })

  const setEmergencyRegion = useCallback((region: EmergencyRegionCode) => {
    setEmergencyRegionState(region)
    localStorage.setItem(REGION_STORAGE_KEY, region)
  }, [])

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.getMe()
      setUser(res.user)
      if (res.user?.preferred_emergency_region) {
        setEmergencyRegion(res.user.preferred_emergency_region)
      }
    } catch {
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }, [setEmergencyRegion])

  useEffect(() => {
    let active = true
    api
      .getMe()
      .then((res) => {
        if (!active) return
        setUser(res.user)
        if (res.user?.preferred_emergency_region) {
          setEmergencyRegion(res.user.preferred_emergency_region)
        }
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [setEmergencyRegion])

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api.login({ email, password })
      setUser(res.user)
      setEmergencyRegion(res.user.preferred_emergency_region)
      return res.user
    },
    [setEmergencyRegion],
  )

  const register = useCallback(
    async (payload: {
      email: string
      full_name: string
      password: string
      preferred_emergency_region: EmergencyRegionCode
    }) => {
      const res = await api.register(payload)
      setUser(res.user)
      setEmergencyRegion(res.user.preferred_emergency_region)
      return res.user
    },
    [setEmergencyRegion],
  )

  const logout = useCallback(async () => {
    try {
      await api.logout()
    } finally {
      setUser(null)
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        emergencyRegion,
        setEmergencyRegion,
        refreshUser,
        login,
        register,
        logout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
