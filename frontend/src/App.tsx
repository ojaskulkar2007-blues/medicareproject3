import { lazy, Suspense } from 'react'
import { MotionConfig } from 'framer-motion'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { PageLayout } from '@/components/layout/PageLayout'
import { Container } from '@/components/ui/Container'
import { Skeleton } from '@/components/ui/Skeleton'
import { AnalysisProvider } from '@/context/AnalysisContext'
import { AuthProvider } from '@/context/AuthContext'
import { useAuth } from '@/hooks/useAuth'

const HomePage = lazy(() =>
  import('@/pages/HomePage').then((m) => ({ default: m.HomePage })),
)
const SymptomCheckerPage = lazy(() =>
  import('@/pages/SymptomCheckerPage').then((m) => ({ default: m.SymptomCheckerPage })),
)
const ResultsPage = lazy(() =>
  import('@/pages/ResultsPage').then((m) => ({ default: m.ResultsPage })),
)
const DiseaseLibraryPage = lazy(() =>
  import('@/pages/DiseaseLibraryPage').then((m) => ({ default: m.DiseaseLibraryPage })),
)
const DiseaseDetailPage = lazy(() =>
  import('@/pages/DiseaseDetailPage').then((m) => ({ default: m.DiseaseDetailPage })),
)
const AnalyticsPage = lazy(() =>
  import('@/pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage })),
)
const HealthInsightsPage = lazy(() =>
  import('@/pages/HealthInsightsPage').then((m) => ({ default: m.HealthInsightsPage })),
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
  import('@/pages/DesignSystemPage').then((m) => ({ default: m.DesignSystemPage })),
)

function RouteFallback() {
  return (
    <div className="py-14">
      <Container className="space-y-4">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-32 w-2/3" />
      </Container>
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

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <AnalysisProvider>
            <AppRoutes />
          </AnalysisProvider>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  )
}
