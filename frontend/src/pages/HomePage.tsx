import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  Cpu,
  Database,
  FileSearch,
  Lock,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react'
import { CapabilitySection } from '@/components/cinematic/CapabilitySection'
import { ExperiencePreloader } from '@/components/cinematic/ExperiencePreloader'
import { ScrollExperience } from '@/components/cinematic/ScrollExperience'
import { Button } from '@/components/ui/Button'
import { PageTransition, RevealSection } from '@/components/ui/MotionPrimitives'

const OrbitalScanner3D = lazy(() =>
  import('@/components/3d/OrbitalScanner3D').then((m) => ({
    default: m.OrbitalScanner3D,
  })),
)

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Select Symptoms',
    body: 'Filter by clinical category or interactive anatomical zones using verified vocabulary terms alongside context.',
  },
  {
    num: '02',
    title: 'Process Your Input',
    body: 'Independent emergency red-flag screening evaluates immediately while symptoms encode into binary ML features.',
  },
  {
    num: '03',
    title: 'Explore Possible Conditions',
    body: 'Inspect up to five ranked educational predictions with matched symptom overlaps and transparent model scores.',
  },
  {
    num: '04',
    title: 'Understand Your Next Steps',
    body: 'Review verified WHO/NHS condition summaries, risk factors, and export an educational doctor-visit note.',
  },
]

const PIPELINE_STAGES = [
  { label: 'Input', sub: 'Validated Symptom Set', icon: FileSearch },
  { label: 'Preprocessing', sub: 'Binary Feature Vector', icon: Database },
  { label: 'Classification', sub: 'Tree / Forest / Bernoulli NB', icon: Cpu },
  { label: 'Ranking', sub: 'Score & Abstention Guard', icon: Activity },
  { label: 'Results', sub: 'Educational Guidance', icon: Stethoscope },
]

export function HomePage() {
  const prefersReducedMotion = Boolean(useReducedMotion())
  const [loadProgress, setLoadProgress] = useState(prefersReducedMotion ? 100 : 12)
  const [sceneReady, setSceneReady] = useState(prefersReducedMotion)
  const [fontsReady, setFontsReady] = useState(prefersReducedMotion)

  const handleSceneProgress = useCallback((pct: number) => {
    setLoadProgress((prev) => Math.max(prev, pct))
  }, [])

  const handleSceneReady = useCallback(() => {
    setSceneReady(true)
    setLoadProgress(100)
  }, [])

  useEffect(() => {
    let active = true
    if (prefersReducedMotion) return

    const fontPromise =
      typeof document !== 'undefined' && 'fonts' in document
        ? document.fonts.ready
        : Promise.resolve()

    fontPromise
      .then(() => {
        if (active) setFontsReady(true)
      })
      .catch(() => {
        if (active) setFontsReady(true)
      })

    const safetyTimer = window.setTimeout(() => {
      if (active) {
        setFontsReady(true)
        setSceneReady(true)
        setLoadProgress(100)
      }
    }, 1400)

    return () => {
      active = false
      window.clearTimeout(safetyTimer)
    }
  }, [prefersReducedMotion])

  const isExperienceReady = sceneReady && fontsReady

  return (
    <PageTransition className="bg-[#05070B] text-[#F4F7FC]">
      <ExperiencePreloader
        progress={loadProgress}
        isReady={isExperienceReady}
        reducedMotion={prefersReducedMotion}
      />

      {/* 450vh Scroll-Driven 3D Medical Intelligence Experience */}
      <ScrollExperience
        reducedMotion={prefersReducedMotion}
        onSceneProgress={handleSceneProgress}
        onSceneReady={handleSceneReady}
      />

      {/* Post-Scroll Editorial Experience & Three Frosted Capability Cards */}
      <CapabilitySection />

      {/* How MediCare Works — Obsidian Clinical Grid */}
      <RevealSection className="border-t border-[rgba(148,163,184,0.14)] bg-[#090D14] py-20 text-[#F4F7FC] sm:py-28">
        <div id="how-it-works" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl space-y-4">
            <p
              className="text-[11px] font-medium tracking-[0.22em] text-[#7B9CFF] uppercase"
              style={{ fontFamily: 'var(--font-mono-tech)' }}
            >
              HOW MEDICARE WORKS
            </p>
            <h2
              className="text-3xl font-semibold tracking-tight text-[#F4F7FC] sm:text-4xl lg:text-5xl"
              style={{ fontFamily: 'var(--font-serif-editorial)' }}
            >
              Structured Clinical Workflow.
            </h2>
            <p className="text-[15px] leading-relaxed text-[#9BA9BD] sm:text-[17px]">
              Four transparent stages engineered to keep urgent safety screening independent
              and machine learning outputs clearly contextualized.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.num}
                className="clinical-glass flex h-full flex-col justify-between rounded-2xl p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#36D6C0]/45"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="text-xl font-semibold text-[#7B9CFF] tabular-nums"
                      style={{ fontFamily: 'var(--font-mono-tech)' }}
                    >
                      {step.num}
                    </span>
                    <span className="h-2 w-2 rounded-full bg-[#36D6C0]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-[#F4F7FC]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#9BA9BD]">{step.body}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Technology Architecture Strip with Live 3D Orbital Diagnostic Node */}
          <div className="clinical-glass-strong mt-14 grid gap-8 rounded-3xl p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-6 lg:col-span-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p
                    className="text-[11px] tracking-[0.2em] text-[#36D6C0] uppercase"
                    style={{ fontFamily: 'var(--font-mono-tech)' }}
                  >
                    MACHINE LEARNING ARCHITECTURE
                  </p>
                  <h3
                    className="mt-2 text-2xl font-semibold text-[#F4F7FC] sm:text-3xl"
                    style={{ fontFamily: 'var(--font-serif-editorial)' }}
                  >
                    From Validated Input to Ranked Possibilities
                  </h3>
                </div>
                <Link
                  to="/analytics"
                  className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#7B9CFF] uppercase hover:text-[#36D6C0]"
                  style={{ fontFamily: 'var(--font-mono-tech)' }}
                >
                  <span>INSPECT MODEL METRICS</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-5">
                {PIPELINE_STAGES.map((stage, idx) => {
                  const Icon = stage.icon
                  return (
                    <div
                      key={stage.label}
                      className="rounded-2xl border border-[rgba(148,163,184,0.14)] bg-[#05070B]/75 p-4 transition-colors hover:border-[#7B9CFF]/40"
                    >
                      <div className="flex items-center justify-between">
                        <Icon className="h-4 w-4 text-[#36D6C0]" aria-hidden="true" />
                        <span
                          className="text-[10px] text-[#64748B]"
                          style={{ fontFamily: 'var(--font-mono-tech)' }}
                        >
                          0{idx + 1}
                        </span>
                      </div>
                      <p className="mt-3 text-sm font-semibold text-[#F4F7FC]">{stage.label}</p>
                      <p className="mt-1 text-xs text-[#9BA9BD]">{stage.sub}</p>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="relative flex h-64 items-center justify-center rounded-2xl border border-[rgba(148,163,184,0.12)] bg-[#05070B]/90 lg:col-span-4">
              <Suspense fallback={<div className="h-full w-full animate-pulse rounded-2xl bg-[#101722]" />}>
                <OrbitalScanner3D />
              </Suspense>
              <span
                className="pointer-events-none absolute bottom-3 left-4 text-[10px] tracking-[0.18em] text-[#9BA9BD] uppercase"
                style={{ fontFamily: 'var(--font-mono-tech)' }}
              >
                LIVE INFERENCE PIPELINE
              </span>
            </div>
          </div>

          {/* Responsible AI + Privacy Row */}
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <div className="clinical-glass flex items-start gap-4 rounded-2xl p-6">
              <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#7B9CFF]" aria-hidden="true" />
              <div className="space-y-1.5">
                <h3 className="font-display text-base font-semibold text-[#F4F7FC]">
                  Responsible AI & Uncalibrated Transparency
                </h3>
                <p className="text-sm leading-relaxed text-[#9BA9BD]">
                  MediCare exposes held-out evaluation splits openly and separates model
                  ranking scores from calibrated diagnostic probabilities, with an explicit
                  low-signal abstention threshold.
                </p>
              </div>
            </div>

            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-red-400/35 bg-red-950/25 p-6 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3.5">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
                <div className="space-y-1 text-xs leading-relaxed text-red-100/90 sm:text-sm">
                  <p className="font-semibold text-white">
                    Educational Information Only — Not a Medical Diagnosis
                  </p>
                  <p>
                    For severe chest pain, breathing distress, sudden weakness, or fainting,
                    contact emergency services immediately (India:{' '}
                    <strong className="text-white">112 / 108</strong> • International: 911 / 999).
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Final CTA Banner */}
          <div className="clinical-glass-strong mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl p-8 sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-xl space-y-2">
              <p
                className="text-[11px] tracking-[0.2em] text-[#36D6C0] uppercase"
                style={{ fontFamily: 'var(--font-mono-tech)' }}
              >
                TAKE THE FIRST STEP
              </p>
              <h2
                className="text-2xl font-semibold text-[#F4F7FC] sm:text-3xl"
                style={{ fontFamily: 'var(--font-serif-editorial)' }}
              >
                Understand Your Symptoms. Prepare Better Clinical Questions.
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/symptom-checker">
                <Button
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Start Symptom Analysis
                </Button>
              </Link>
              <Link to="/diseases">
                <Button variant="outline" size="lg">
                  Explore Disease Library
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </RevealSection>
    </PageTransition>
  )
}
