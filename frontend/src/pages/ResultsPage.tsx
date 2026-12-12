import { lazy, Suspense, useMemo } from 'react'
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
import { AnimatedCounter } from '@/components/ui/AnimatedCounter'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { CircularScoreRing } from '@/components/ui/CircularScoreRing'
import { Container } from '@/components/ui/Container'
import { PageTransition } from '@/components/ui/MotionPrimitives'
import { StatusBanner } from '@/components/ui/StatusBanner'
import { useAnalysis } from '@/hooks/useAnalysis'
import { downloadSummaryFile } from '@/utils/reportExport'
import heroBiophotonicsImg from '@/assets/images/hero-biophotonics-core.webp'
import cardioImg from '@/assets/images/category-cardio-resp.webp'

const OrbitalScanner3D = lazy(() =>
  import('@/components/3d/OrbitalScanner3D').then((m) => ({
    default: m.OrbitalScanner3D,
  })),
)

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
            <Card surface="glass" padding="lg" className="relative overflow-hidden space-y-5 text-center">
              <img
                src={heroBiophotonicsImg}
                alt=""
                aria-hidden="true"
                className="masked-biophotonic pointer-events-none mx-auto h-40 w-40 object-contain opacity-75"
              />
              <h1 className="font-display text-2xl font-bold text-[#F4F7FC] sm:text-3xl">
                No Active Symptom Analysis
              </h1>
              <p className="mx-auto max-w-md text-sm leading-relaxed text-[#9BA9BD]">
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
      {/* Atmospheric Analysis Dossier Header */}
      <div className="relative overflow-hidden border-b border-[rgba(148,163,184,0.14)] bg-[#060910] py-10 sm:py-12">
        <img
          src={cardioImg}
          alt=""
          aria-hidden="true"
          className="masked-fade-right pointer-events-none absolute inset-y-0 right-0 hidden h-full w-2/5 object-cover opacity-28 lg:block"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060910] via-[#060910]/88 to-transparent" />

        <Container className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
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
              <span className="text-xs text-[#9BA9BD]">
                Analyzed {formattedDate}
              </span>
            </div>
            <h1 className="font-display text-3xl font-bold text-[#F4F7FC] sm:text-4xl lg:text-5xl">
              Your Symptom Analysis
            </h1>
            <p className="text-sm text-[#9BA9BD]">
              Model:{' '}
              <strong className="text-[#F4F7FC]">{lastResult.model_algorithm}</strong> (
              {lastResult.model_version}) • Session{' '}
              <code className="rounded-md border border-[rgba(148,163,184,0.18)] bg-[#090D14] px-2 py-0.5 text-xs text-[#36D6C0]">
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
        </Container>
      </div>

      <div className="py-10 sm:py-12">
        <Container className="space-y-8">
          {/* Instant Urgent Emergency Alert (zero animation delay) */}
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
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <h2 className="font-display text-xl font-bold text-[#F4F7FC]">
                  Ranked Educational Predictions
                </h2>
                <span
                  className="text-[11px] tracking-wider text-[#9BA9BD]"
                  style={{ fontFamily: 'var(--font-mono-tech)' }}
                >
                  UNCALIBRATED ML SCORES — NOT DISEASE PROBABILITIES
                </span>
              </div>

              {lastResult.predictions.length === 0 ? (
                <Card surface="glass" padding="lg" className="space-y-3">
                  <p className="font-display text-base font-bold text-[#F4F7FC]">
                    No confident predictions returned
                  </p>
                  <p className="text-sm text-[#9BA9BD]">
                    The selected feature combination did not provide enough signal above the
                    model&apos;s minimum confidence threshold. Add more specific symptoms or consult a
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
                        surface="glass"
                        padding="lg"
                        interactive
                        className="space-y-4"
                      >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                          <div className="flex items-start gap-3.5">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7B9CFF]/45 bg-[#7B9CFF]/15 font-display text-sm font-bold text-[#7B9CFF] tabular-nums">
                              #{item.rank}
                            </span>
                            <div>
                              <h3 className="font-display text-xl font-bold text-[#F4F7FC] capitalize">
                                {item.disease_name}
                              </h3>
                              <p className="mt-0.5 text-xs text-[#9BA9BD]">
                                {item.score_label}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 self-end sm:self-center">
                            <div className="text-right">
                              <span
                                className="block text-[10px] tracking-[0.16em] text-[#9BA9BD] uppercase"
                                style={{ fontFamily: 'var(--font-mono-tech)' }}
                              >
                                Model Score
                              </span>
                              <span className="text-xs text-[#64748B]">
                                Uncalibrated ranking
                              </span>
                            </div>
                            <CircularScoreRing
                              value={pct}
                              size={74}
                              strokeWidth={5.5}
                              accentColor={item.rank === 1 ? '#36D6C0' : '#7B9CFF'}
                              label={`${pct.toFixed(1)}%`}
                            />
                          </div>
                        </div>

                        {/* Horizontal Score Bar */}
                        <div className="h-1.5 overflow-hidden rounded-full bg-[#090D14]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#7B9CFF] to-[#36D6C0]"
                            style={{ width: `${Math.max(pct, 4)}%` }}
                          />
                        </div>

                        <p className="text-sm leading-relaxed text-[#E2E8F0]">
                          {item.explanation}
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(148,163,184,0.14)] pt-3.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-medium text-[#9BA9BD]">
                              Matched features:
                            </span>
                            {item.matched_symptoms.length > 0 ? (
                              item.matched_symptoms.map((sym) => (
                                <Badge key={sym} variant="teal">
                                  {sym}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-xs text-[#64748B]">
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

            {/* Telemetry Visual + Explanation & Safety Sidebar */}
            <div className="space-y-5 lg:col-span-4">
              <Card surface="glass" padding="none" className="overflow-hidden">
                <div className="relative h-48 w-full border-b border-[rgba(148,163,184,0.12)] bg-[#05070B]">
                  <Suspense fallback={<div className="h-full w-full animate-pulse bg-[#090D14]" />}>
                    <OrbitalScanner3D />
                  </Suspense>
                </div>
                <div className="flex items-center justify-between gap-2 p-4 text-xs">
                  <div>
                    <span
                      className="block text-[10px] tracking-[0.18em] text-[#36D6C0] uppercase"
                      style={{ fontFamily: 'var(--font-mono-tech)' }}
                    >
                      INFERENCE VECTOR VERIFIED
                    </span>
                    <p className="mt-1 text-[#9BA9BD]">
                      Top score:{' '}
                      <strong className="text-[#F4F7FC] tabular-nums">
                        {lastResult.predictions[0] ? (
                          <AnimatedCounter
                            value={Math.min(100, Math.round(lastResult.predictions[0].model_score * 1000) / 10)}
                            decimals={1}
                            suffix="%"
                          />
                        ) : (
                          'N/A'
                        )}
                      </strong>
                    </p>
                  </div>
                  <Activity className="h-4 w-4 text-[#7B9CFF]" aria-hidden="true" />
                </div>
              </Card>

              <Card surface="elevated" padding="md" className="space-y-3">
                <div className="flex items-center gap-2 text-[#F4F7FC]">
                  <Cpu className="h-4 w-4 text-[#7B9CFF]" aria-hidden="true" />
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
                  <p className="text-xs text-amber-300">
                    Ignored unsupported inputs: {lastResult.unsupported_symptoms.join(', ')}
                  </p>
                )}
                <p className="text-xs leading-relaxed text-[#9BA9BD]">
                  {lastResult.context_usage_note}
                </p>
              </Card>

              <Card surface="sand" padding="md" className="space-y-3">
                <div className="flex items-center gap-2 text-[#F4F7FC]">
                  <Info className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  <h2 className="font-display text-base font-bold">
                    Why This Is Not a Diagnosis
                  </h2>
                </div>
                <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[#E2E8F0]">
                  {lastResult.limitations.map((lim) => (
                    <li key={lim}>{lim}</li>
                  ))}
                </ul>
                <p className="border-t border-amber-400/20 pt-2.5 text-xs font-medium text-[#F4F7FC]">
                  {lastResult.safety_notice}
                </p>
              </Card>

              <Card surface="subtle" padding="md" className="space-y-2 border-red-400/25">
                <div className="flex items-center gap-2 text-[#F4F7FC]">
                  <ShieldAlert className="h-4 w-4 text-red-400" aria-hidden="true" />
                  <h2 className="font-display text-sm font-bold">Emergency Reminder</h2>
                </div>
                <p className="text-xs leading-relaxed text-[#9BA9BD]">
                  {lastResult.emergency_notice.disclaimer} Emergency services (
                  {lastResult.emergency_notice.region}):{' '}
                  <strong className="text-white">
                    {lastResult.emergency_notice.emergency_number}
                  </strong>
                  .
                </p>
              </Card>
            </div>
          </div>
        </Container>
      </div>
    </PageTransition>
  )
}
