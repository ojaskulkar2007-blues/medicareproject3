import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { PageLayout } from '@/components/layout/PageLayout'
import { AnalysisProvider } from '@/context/AnalysisContext'
import { AuthProvider } from '@/context/AuthContext'
import { useAuth } from '@/hooks/useAuth'

const HomePage = lazy(() =>
  import('@/pages/HomePage').then((m) => ({ default: m.HomePage })),
)
const SymptomCheckerPage = lazy(() =>
  import('@/pages/SymptomCheckerPage').then((m) => ({
    default: m.SymptomCheckerPage,
  })),
)
const ResultsPage = lazy(() =>
  import('@/pages/ResultsPage').then((m) => ({ default: m.ResultsPage })),
)
const DiseaseLibraryPage = lazy(() =>
  import('@/pages/DiseaseLibraryPage').then((m) => ({
    default: m.DiseaseLibraryPage,
  })),
)
const DiseaseDetailPage = lazy(() =>
  import('@/pages/DiseaseDetailPage').then((m) => ({
    default: m.DiseaseDetailPage,
  })),
)
const AnalyticsPage = lazy(() =>
  import('@/pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage })),
)
const HealthInsightsPage = lazy(() =>
  import('@/pages/HealthInsightsPage').then((m) => ({
    default: m.HealthInsightsPage,
  })),
)
const AboutPage = lazy(() =>
  import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })),
)
const ContactPage = lazy(() =>
  import('@/pages/ContactPage').then((m) => ({ default: m.ContactPage })),
)
const LoginPage = lazy(() =>
  import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage })),
)
const RegisterPage = lazy(() =>
  import('@/pages/RegisterPage').then((m) => ({ default: m.RegisterPage })),
)
const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
)
const ProfilePage = lazy(() =>
  import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })),
)
const SettingsPage = lazy(() =>
  import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
)
const LegalPage = lazy(() =>
  import('@/pages/LegalPage').then((m) => ({ default: m.LegalPage })),
)
const DesignSystemPage = lazy(() =>
  import('@/pages/DesignSystemPage').then((m) => ({
    default: m.DesignSystemPage,
  })),
)

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
  }, [pathname, hash])
  return null
}

function RouteFallback() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4">
      <div className="relative flex h-12 w-12 items-center justify-center">
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-[#7B9CFF]/25 border-t-[#36D6C0]" />
        <div className="h-3 w-3 rounded-full bg-[#7B9CFF]/80 shadow-[0_0_14px_#7B9CFF]" />
      </div>
      <p
        className="text-[11px] tracking-[0.2em] text-[#9BA9BD] uppercase"
        style={{ fontFamily: 'var(--font-mono-tech)' }}
      >
        Loading Workspace
      </p>
    </div>
  )
}

function AppRoutes() {
  const { user, logout } = useAuth()

  return (
    <PageLayout user={user} onLogout={() => void logout()}>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/symptom-checker" element={<SymptomCheckerPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/results/:sessionId" element={<ResultsPage />} />
          <Route path="/diseases" element={<DiseaseLibraryPage />} />
          <Route path="/diseases/:slug" element={<DiseaseDetailPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/insights" element={<HealthInsightsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/privacy" element={<LegalPage mode="privacy" />} />
          <Route path="/terms" element={<LegalPage mode="terms" />} />
          <Route path="/disclaimer" element={<LegalPage mode="disclaimer" />} />
          <Route path="/design-system" element={<DesignSystemPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </Suspense>
    </PageLayout>
  )
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollToTop />
        <AuthProvider>
          <AnalysisProvider>
            <AppRoutes />
          </AnalysisProvider>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  )
}

export default App
