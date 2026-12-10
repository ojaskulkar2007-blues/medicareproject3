import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowLeft,
  BookOpen,
  Cpu,
  Download,
  Info,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageTransition } from '@/components/ui/MotionPrimitives'
import { StatusBanner } from '@/components/ui/StatusBanner'
import { useAnalysis } from '@/hooks/useAnalysis'
import { downloadSummaryFile } from '@/utils/reportExport'

export function ResultsPage() {
  const navigate = useNavigate()
  const { lastResult, clearResult } = useAnalysis()

  const formattedDate = useMemo(() => {
    if (!lastResult) return ''
    return new Date(lastResult.analyzed_at).toLocaleString()
  }, [lastResult])

  if (!lastResult) {
    return (
      <PageTransition>
        <div className="py-16 sm:py-24">
          <Container narrow>
            <Card surface="elevated" padding="lg" className="space-y-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-soft-blue-grey text-royal-cobalt">
                <Activity className="h-7 w-7" aria-hidden="true" />
              </div>
              <h1 className="font-display text-2xl font-extrabold text-midnight-navy sm:text-3xl">
                No Active Symptom Analysis
              </h1>
              <p className="mx-auto max-w-md text-sm leading-relaxed text-slate-muted">
                Start a symptom check to inspect ranked machine learning predictions,
                matched features, and educational condition resources.
              </p>
              <div className="pt-2">
                <Link to="/symptom-checker">
                  <Button variant="primary">Go to Symptom Checker</Button>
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
      <div className="py-10 sm:py-14">
        <Container className="space-y-8">
          {/* Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-6 lg:flex-row lg:items-end">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={
                    lastResult.result_status === 'emergency_flagged'
                      ? 'urgent'
                      : lastResult.result_status === 'insufficient_information'
                        ? 'caution'
                        : 'teal'
                  }
                >
                  {lastResult.result_status === 'emergency_flagged'
                    ? 'Emergency Notice Triggered'
                    : lastResult.result_status === 'insufficient_information'
                      ? 'Insufficient Signal / Abstention'
                      : 'Educational Ranked Output'}
                </Badge>
                <span className="text-xs text-slate-muted">
                  Analyzed {formattedDate}
                </span>
              </div>
              <h1 className="font-display text-3xl font-extrabold text-midnight-navy sm:text-4xl">
                Your Symptom Analysis
              </h1>
              <p className="text-sm text-slate-muted">
                Model: <strong className="text-midnight-navy">{lastResult.model_algorithm}</strong>{' '}
                ({lastResult.model_version}) • Session{' '}
                <code className="rounded bg-soft-blue-grey px-1.5 py-0.5 text-xs">
                  {lastResult.session_uuid.slice(0, 8)}
                </code>
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<ArrowLeft className="h-4 w-4" />}
                onClick={() => navigate('/symptom-checker')}
              >
                Review Symptoms
              </Button>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Download className="h-4 w-4" />}
                onClick={() => downloadSummaryFile(lastResult)}
              >
                Download Summary
              </Button>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<RotateCcw className="h-4 w-4" />}
                onClick={() => {
                  clearResult()
                  navigate('/symptom-checker')
                }}
              >
                New Analysis
              </Button>
            </div>
          </div>

          {/* Urgent Emergency Alert if Triggered */}
          {lastResult.emergency_notice.triggered && (
            <StatusBanner
              tone="urgent"
              live
              title={lastResult.emergency_notice.headline}
              description={
                <div className="space-y-1">
                  <p>{lastResult.emergency_notice.guidance}</p>
                  <p className="text-xs font-semibold">
                    Flagged indicators:{' '}
                    {lastResult.emergency_notice.matched_red_flags.join(' • ')}
                  </p>
                </div>
              }
            />
          )}

          {/* Abstention / Low-Confidence Notice */}
          {lastResult.abstention_reason && (
            <StatusBanner
              tone="caution"
              title="Model Abstention / Low-Confidence Input Notice"
              description={lastResult.abstention_reason}
            />
          )}

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Ranked Predictions Column */}
            <div className="space-y-5 lg:col-span-8">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-midnight-navy">
                  Ranked Educational Predictions
                </h2>
                <span className="text-xs font-medium text-slate-muted">
                  Uncalibrated ML scores (not disease probabilities)
                </span>
              </div>

              {lastResult.predictions.length === 0 ? (
                <Card surface="elevated" padding="lg" className="space-y-3">
                  <p className="font-display text-base font-bold text-midnight-navy">
                    No confident predictions returned
                  </p>
                  <p className="text-sm text-slate-muted">
                    The selected feature combination did not provide enough signal above the
                    model’s minimum confidence threshold. Add more specific symptoms or consult a
                    qualified healthcare professional.
                  </p>
                </Card>
              ) : (
                <div className="space-y-4">
                  {lastResult.predictions.map((item) => {
                    const pct = Math.min(100, Math.max(0, Math.round(item.model_score * 1000) / 10))
                    return (
                      <Card
                        key={`${item.rank}-${item.disease_name}`}
                        surface="elevated"
                        padding="lg"
                        className="space-y-4"
                      >
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                          <div className="flex items-start gap-3.5">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-midnight-navy font-display text-sm font-extrabold text-pure-white tabular-nums">
                              #{item.rank}
                            </span>
                            <div>
                              <h3 className="font-display text-lg font-bold text-midnight-navy capitalize">
                                {item.disease_name}
                              </h3>
                              <p className="mt-0.5 text-xs text-slate-muted">
                                {item.score_label}
                              </p>
                            </div>
                          </div>

                          <div className="text-left sm:text-right">
                            <span className="font-display text-xl font-extrabold text-royal-cobalt tabular-nums">
                              {pct.toFixed(1)}%
                            </span>
                            <p className="text-[11px] text-slate-muted">Model Score</p>
                          </div>
                        </div>

                        {/* Score bar */}
                        <div className="h-2 overflow-hidden rounded-full bg-soft-blue-grey">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-royal-cobalt to-medical-teal"
                            style={{ width: `${Math.max(pct, 4)}%` }}
                          />
                        </div>

                        <p className="text-sm leading-relaxed text-deep-ink/85">
                          {item.explanation}
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-medium text-slate-muted">
                              Matched features:
                            </span>
                            {item.matched_symptoms.length > 0 ? (
                              item.matched_symptoms.map((sym) => (
                                <Badge key={sym} variant="teal">
                                  {sym}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-xs text-slate-muted">
                                Statistical feature combination
                              </span>
                            )}
                          </div>

                          <Link
                            to={
                              item.disease_slug
                                ? `/diseases/${item.disease_slug}`
                                : `/diseases?q=${encodeURIComponent(item.disease_name)}`
                            }
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              leftIcon={<BookOpen className="h-3.5 w-3.5" />}
                            >
                              View Condition Info
                            </Button>
                          </Link>
                        </div>
                      </Card>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Explanation & Safety Sidebar */}
            <div className="space-y-5 lg:col-span-4">
              <Card surface="elevated" padding="md" className="space-y-3">
                <div className="flex items-center gap-2 text-midnight-navy">
                  <Cpu className="h-4 w-4 text-royal-cobalt" aria-hidden="true" />
                  <h2 className="font-display text-base font-bold">
                    Selected Input Features ({lastResult.validated_symptoms.length})
                  </h2>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {lastResult.validated_symptoms.map((sym) => (
                    <Badge key={sym} variant="cobalt">
                      {sym.replaceAll('_', ' ')}
                    </Badge>
                  ))}
                </div>
                {lastResult.unsupported_symptoms.length > 0 && (
                  <p className="text-xs text-caution">
                    Ignored unsupported inputs: {lastResult.unsupported_symptoms.join(', ')}
                  </p>
                )}
                <p className="text-xs leading-relaxed text-slate-muted">
                  {lastResult.context_usage_note}
                </p>
              </Card>

              <Card surface="sand" padding="md" className="space-y-3">
                <div className="flex items-center gap-2 text-midnight-navy">
                  <Info className="h-4 w-4 text-caution" aria-hidden="true" />
                  <h2 className="font-display text-base font-bold">
                    Why This Is Not a Diagnosis
                  </h2>
                </div>
                <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-deep-ink/85">
                  {lastResult.limitations.map((lim) => (
                    <li key={lim}>{lim}</li>
                  ))}
                </ul>
                <p className="border-t border-amber-900/10 pt-2.5 text-xs font-medium text-deep-ink">
                  {lastResult.safety_notice}
                </p>
              </Card>

              <Card surface="subtle" padding="md" className="space-y-2">
                <div className="flex items-center gap-2 text-midnight-navy">
                  <ShieldAlert className="h-4 w-4 text-urgent" aria-hidden="true" />
                  <h2 className="font-display text-sm font-bold">Emergency Reminder</h2>
                </div>
                <p className="text-xs leading-relaxed text-slate-muted">
                  {lastResult.emergency_notice.disclaimer} Emergency services (
                  {lastResult.emergency_notice.region}):{' '}
                  <strong>{lastResult.emergency_notice.emergency_number}</strong>.
                </p>
              </Card>
            </div>
          </div>
        </Container>
      </div>
    </PageTransition>
  )
}
