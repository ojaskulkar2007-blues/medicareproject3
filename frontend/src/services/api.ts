import type {
  AnalyticsPayload,
  AuthUser,
  DiseaseDetail,
  DiseaseSummary,
  EmergencyRegionCode,
  HistorySessionEntry,
  PredictionContextInput,
  PredictionResponse,
  SymptomItem,
} from '@/types'

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api'

export class ApiError extends Error {
  readonly status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  })

  if (!response.ok) {
    let detail = `Request failed (${response.status})`
    try {
      const payload = (await response.json()) as { detail?: string; message?: string }
      detail = payload.detail ?? payload.message ?? detail
    } catch {
      // ignore non-JSON error bodies
    }
    throw new ApiError(detail, response.status)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export interface HealthResponse {
  status: string
  database: string
  ml_ready: boolean
  active_model: string | null
  symptom_count: number
  disease_count: number
}

export interface InsightItem {
  id: string
  category: string
  title: string
  summary: string
  takeaways: string[]
  source_name: string
  source_url: string
}

export interface InsightsPayload {
  modules: InsightItem[]
  faqs: Array<{ question: string; answer: string }>
}

export interface AssistantExplainResponse {
  answer: string
  source_type: 'verified_glossary' | 'llm_assisted'
  matched_topics: string[]
  disclaimer: string
}

export const api = {
  getHealth: () => request<HealthResponse>('/health'),

  getSymptoms: (params?: { category?: string; q?: string }) => {
    const search = new URLSearchParams()
    if (params?.category && params.category !== 'All') search.set('category', params.category)
    if (params?.q?.trim()) search.set('q', params.q.trim())
    const qs = search.toString()
    return request<{ items: SymptomItem[]; total: number }>(
      `/symptoms${qs ? `?${qs}` : ''}`,
    )
  },

  getDiseases: (params?: { category?: string; q?: string; letter?: string }) => {
    const search = new URLSearchParams()
    if (params?.category && params.category !== 'All') search.set('category', params.category)
    if (params?.q?.trim()) search.set('q', params.q.trim())
    if (params?.letter && params.letter !== 'All') search.set('letter', params.letter)
    const qs = search.toString()
    return request<{ items: DiseaseSummary[]; categories: string[]; total: number }>(
      `/diseases${qs ? `?${qs}` : ''}`,
    )
  },

  getDiseaseBySlug: (slug: string) => request<DiseaseDetail>(`/diseases/${encodeURIComponent(slug)}`),

  getAnalytics: () => request<AnalyticsPayload>('/analytics'),

  predict: (symptoms: string[], context?: PredictionContextInput) =>
    request<PredictionResponse>('/predict', {
      method: 'POST',
      body: JSON.stringify({ symptoms, context }),
    }),

  submitFeedback: (payload: {
    category: string
    subject: string
    message: string
    rating?: number
  }) =>
    request<{ id: number; status: string; message: string }>('/feedback', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getInsights: () => request<InsightsPayload>('/insights'),

  explainTerm: (question: string) =>
    request<AssistantExplainResponse>('/assistant/explain', {
      method: 'POST',
      body: JSON.stringify({ question }),
    }),

  register: (payload: {
    email: string
    full_name: string
    password: string
    preferred_emergency_region: EmergencyRegionCode
  }) =>
    request<{ user: AuthUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<{ user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () =>
    request<{ status: string }>('/auth/logout', {
      method: 'POST',
    }),

  getMe: () => request<{ user: AuthUser | null }>('/auth/me'),

  getHistory: () => request<{ items: HistorySessionEntry[] }>('/account/history'),

  clearHistory: () =>
    request<{ deleted_count: number }>('/account/history', {
      method: 'DELETE',
    }),

  updateProfile: (payload: {
    full_name?: string
    preferred_emergency_region?: EmergencyRegionCode
  }) =>
    request<{ user: AuthUser }>('/account/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteAccount: () =>
    request<{ status: string }>('/account', {
      method: 'DELETE',
    }),
}
