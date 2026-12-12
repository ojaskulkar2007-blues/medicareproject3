import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, ArrowRight, Clock, Settings, ShieldAlert, User } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageTransition } from '@/components/ui/MotionPrimitives'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatusBanner } from '@/components/ui/StatusBanner'
import { useAuth } from '@/hooks/useAuth'
import { api, ApiError } from '@/services/api'
import type { HistorySessionEntry } from '@/types'
import heroBiophotonicsImg from '@/assets/images/hero-biophotonics-core.webp'

export function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth()
  const [history, setHistory] = useState<HistorySessionEntry[]>([])
  const [loadedUserId, setLoadedUserId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const loading = Boolean(user) && loadedUserId !== user?.id

  useEffect(() => {
    if (!user) return
    let active = true
    api
      .getHistory()
      .then((res) => {
        if (active) {
          setHistory(res.items)
          setLoadedUserId(user.id)
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof ApiError ? err.message : 'Unable to load session history.')
          setLoadedUserId(user.id)
        }
      })
    return () => {
      active = false
    }
  }, [user])

  if (!authLoading && !user) {
    return (
      <PageTransition>
        <div className="py-16 sm:py-24">
          <Container narrow>
            <Card surface="glass" interactive padding="lg" className="space-y-4 text-center">
              <h1 className="font-display text-2xl font-bold text-[#F4F7FC]">
                Sign In to Access Your Dashboard
              </h1>
              <p className="mx-auto max-w-md text-sm text-[#9BA9BD]">
                Accounts are optional in MediCare. Sign in to view saved symptom history,
                or continue straight to the Symptom Checker without an account.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link to="/login">
                  <Button variant="primary">Sign In</Button>
                </Link>
                <Link to="/symptom-checker">
                  <Button variant="outline">Symptom Checker</Button>
                </Link>
              </div>
            </Card>
          </Container>
        </div>
      </PageTransition>
    )
  }

  return (
    <PageTransition>
      <div className="relative overflow-hidden border-b border-[rgba(148,163,184,0.14)] bg-[#060910] py-10 sm:py-12">
        <img
          src={heroBiophotonicsImg}
          alt=""
          aria-hidden="true"
          className="masked-fade-right pointer-events-none absolute inset-y-0 right-0 hidden h-full w-2/5 object-cover opacity-22 lg:block"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060910] via-[#060910]/90 to-transparent" />

        <Container className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <Badge variant="teal">Member Workspace</Badge>
            <h1 className="font-display text-3xl font-bold text-[#F4F7FC] sm:text-4xl">
              Welcome back, {user?.full_name ?? 'Member'}
            </h1>
            <p className="text-sm text-[#9BA9BD]">
              Review past educational ML symptom analyses or manage your privacy controls.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/profile">
              <Button variant="outline" size="sm" leftIcon={<User className="h-4 w-4" />}>
                Profile
              </Button>
            </Link>
            <Link to="/settings">
              <Button variant="outline" size="sm" leftIcon={<Settings className="h-4 w-4" />}>
                Privacy &amp; Settings
              </Button>
            </Link>
            <Link to="/symptom-checker">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
                New Analysis
              </Button>
            </Link>
          </div>
        </Container>
      </div>

      <div className="py-10 sm:py-12">
        <Container className="space-y-8">
          {error && <StatusBanner tone="caution" title="History Notice" description={error} />}

          {authLoading || loading ? (
            <div className="space-y-4">
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          ) : history.length === 0 ? (
            <Card surface="glass" padding="lg" className="space-y-3 text-center">
              <Activity className="mx-auto h-8 w-8 text-[#7B9CFF]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#F4F7FC]">
                No Saved Analyses Yet
              </h2>
              <p className="text-sm text-[#9BA9BD]">
                Run a symptom check while signed in to save educational session records here.
              </p>
              <div className="pt-1">
                <Link to="/symptom-checker">
                  <Button variant="primary" size="sm">
                    Start Symptom Check
                  </Button>
                </Link>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-[#F4F7FC]">
                Previous Symptom Analyses ({history.length})
              </h2>
              {history.map((item) => (
                <Card
                  key={item.session_uuid}
                  surface="glass"
                  interactive
                  padding="md"
                  className="space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-[#9BA9BD]">
                      <Clock className="h-3.5 w-3.5 text-[#36D6C0]" aria-hidden="true" />
                      <span>{new Date(item.analyzed_at).toLocaleString()}</span>
                      {item.model_algorithm && <span>• {item.model_algorithm}</span>}
                    </div>
                    <div className="flex items-center gap-2">
                      {item.emergency_triggered && (
                        <Badge variant="urgent" icon={<ShieldAlert className="h-3 w-3" />}>
                          Red-Flag Triggered
                        </Badge>
                      )}
                      {item.top_prediction && (
                        <Badge variant="cobalt">
                          Top output: {item.top_prediction}
                          {item.top_score !== null ? ` (${(item.top_score * 100).toFixed(1)}%)` : ''}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {item.selected_symptoms.map((sym) => (
                      <span
                        key={sym}
                        className="rounded-lg border border-[rgba(148,163,184,0.16)] bg-[#090D14] px-2.5 py-1 text-xs font-medium text-[#E2E8F0]"
                      >
                        {sym.replaceAll('_', ' ')}
                      </span>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Container>
      </div>
    </PageTransition>
  )
}
