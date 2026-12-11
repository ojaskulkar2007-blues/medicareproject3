import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { AnalysisProvider } from '@/context/AnalysisContext'
import { AuthProvider } from '@/context/AuthContext'
import { HomePage } from '@/pages/HomePage'
import { SymptomCheckerPage } from '@/pages/SymptomCheckerPage'
import { AnalyticsPage } from '@/pages/AnalyticsPage'
import { LoginPage } from '@/pages/LoginPage'
import { LegalPage } from '@/pages/LegalPage'
import { evaluateLocalRedFlags } from '@/utils/redFlagScreening'

function withProviders(ui: React.ReactNode) {
  return (
    <MemoryRouter>
      <AuthProvider>
        <AnalysisProvider>{ui}</AnalysisProvider>
      </AuthProvider>
    </MemoryRouter>
  )
}

describe('Phase 3 Core Pages & Safety Logic', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    sessionStorage.clear()
    localStorage.clear()
  })

  it('renders HomePage cinematic 3D stages, live backend status, and capability cards without fake metrics', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async (url: string) => {
        if (url.includes('/health')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              status: 'ok',
              database: 'connected',
              ml_ready: true,
              active_model: 'Bernoulli Naive Bayes',
              symptom_count: 328,
              disease_count: 12,
            }),
          }
        }
        return { ok: true, status: 200, json: async () => ({ user: null }) }
      }),
    )
    render(withProviders(<HomePage />))

    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: /Intelligence That Understands Health/i }),
      ).toBeInTheDocument(),
    )
    expect(screen.getAllByRole('link', { name: /Start Symptom Analysis/i })[0]).toHaveAttribute(
      'href',
      '/symptom-checker',
    )
    expect(screen.getByRole('link', { name: /Explore MediCare/i })).toHaveAttribute(
      'href',
      '#medicare-experience',
    )
    await waitFor(() => expect(screen.getByText('READY')).toBeInTheDocument())
    expect(
      screen.getByRole('heading', { name: 'INTELLIGENT SYMPTOM ANALYSIS' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'UNDERSTANDABLE HEALTH INFORMATION' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'RESPONSIBLE HEALTH GUIDANCE' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /CHECK YOUR SYMPTOMS/i })).toHaveAttribute(
      'href',
      '/symptom-checker',
    )
  })

  it('evaluates independent emergency red flags immediately with India 112 default', () => {
    const notice = evaluateLocalRedFlags(
      ['sharp_chest_pain', 'shortness_of_breath'],
      '',
      'severe',
      'IN',
    )
    expect(notice.triggered).toBe(true)
    expect(notice.emergency_number).toContain('112')
    expect(notice.matched_red_flags.length).toBeGreaterThanOrEqual(2)
  })

  it('enforces minimum symptom validation in SymptomCheckerPage and triggers red-flag banner on chest pain', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async (url: string) => {
        if (url.includes('/symptoms')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              items: [
                {
                  id: 1,
                  slug: 'headache',
                  display_name: 'Headache',
                  dataset_column: 'headache',
                  category: 'Neurological',
                  is_red_flag: false,
                  description: 'Pain in the head region.',
                },
                {
                  id: 2,
                  slug: 'sharp-chest-pain',
                  display_name: 'Sharp Chest Pain',
                  dataset_column: 'sharp chest pain',
                  category: 'Cardiovascular',
                  is_red_flag: true,
                  description: 'Acute pain in chest area.',
                },
              ],
              total: 2,
            }),
          }
        }
        return { ok: true, status: 200, json: async () => ({ user: null }) }
      }),
    )

    render(withProviders(<SymptomCheckerPage />))
    await waitFor(() => expect(screen.getByText('Headache')).toBeInTheDocument())

    // Submitting with 0 symptoms shows validation message
    await user.click(screen.getByRole('button', { name: /Analyze Symptoms/i }))
    expect(
      screen.getByText(/Please select at least 2 symptoms/i),
    ).toBeInTheDocument()

    // Selecting red-flag symptom triggers immediate alert banner without API call
    await user.click(screen.getByRole('button', { name: /Sharp Chest Pain/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/112/)
  })

  it('shows honest empty state in AnalyticsPage when models are untrained', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async (url: string) => {
        if (url.includes('/analytics')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              models_trained: false,
              active_model: null,
              dataset_info: null,
              models: [],
              confusion_matrix_sample: null,
              class_performance: [],
            }),
          }
        }
        return { ok: true, status: 200, json: async () => ({ user: null }) }
      }),
    )

    render(withProviders(<AnalyticsPage />))
    await waitFor(() =>
      expect(screen.getByText(/Models Have Not Been Trained Yet/i)).toBeInTheDocument(),
    )
  })

  it('supports password visibility toggle on redesigned split-screen LoginPage', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ user: null }) }),
    )
    render(withProviders(<LoginPage />))

    const pwInput = screen.getByLabelText(/^Password$/i) as HTMLInputElement
    expect(pwInput.type).toBe('password')

    await user.click(screen.getByRole('button', { name: /Show password/i }))
    expect(pwInput.type).toBe('text')
  })

  it('renders readable LegalPage with interactive Table of Contents', () => {
    render(withProviders(<LegalPage mode="disclaimer" />))
    expect(
      screen.getByRole('heading', { name: /Medical Safety & ML Output Disclaimer/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('navigation', { name: /Document table of contents/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /1\. Not a Medical Diagnosis/i })).toHaveAttribute(
      'href',
      '#section-1',
    )
  })
})
