import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from 'framer-motion'
import { ArrowRight, Lock, Microscope, ShieldAlert } from 'lucide-react'
import { CapabilitySection } from '@/components/cinematic/CapabilitySection'
import { ExperiencePreloader } from '@/components/cinematic/ExperiencePreloader'
import { NeuralPipelineConduit } from '@/components/cinematic/NeuralPipelineConduit'
import { ScrollExperience } from '@/components/cinematic/ScrollExperience'
import { Badge } from '@/components/ui/Badge'
import { PageTransition, RevealSection } from '@/components/ui/MotionPrimitives'
import { SpotlightCard } from '@/components/vfx/SpotlightCard'
import cardioImg from '@/assets/images/category-cardio-resp.webp'
import labDarkImg from '@/assets/images/about-diagnostics-lab.webp'

const OrbitalScanner3D = lazy(() =>
  import('@/components/3d/OrbitalScanner3D').then((m) => ({
    default: m.OrbitalScanner3D,
  })),
)

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Select Symptoms',
    body: 'Filter via clinical categories or interactive anatomical torso hotspots using validated vocabulary terms.',
  },
  {
    num: '02',
    title: 'Process Your Input',
    body: 'Independent emergency red-flag screening runs immediately while symptoms encode into binary ML features.',
  },
  {
    num: '03',
    title: 'Explore Possible Conditions',
    body: 'Inspect up to five ranked educational predictions with matched symptom overlaps and model scores.',
  },
  {
    num: '04',
    title: 'Understand Your Next Steps',
    body: 'Review verified WHO/NHS condition summaries, risk factors, and export an educational doctor-visit note.',
  },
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

      {/* Post-Scroll Editorial Experience & Three Spotlight Capability Cards */}
      <CapabilitySection />

      {/* Atmospheric Full-Bleed Research Feature Split Band */}
      <RevealSection className="relative overflow-hidden border-t border-[rgba(148,163,184,0.14)] bg-[#070B12] py-20 sm:py-28">
        <img
          src={labDarkImg}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="masked-fade-right pointer-events-none absolute inset-y-0 right-0 hidden h-full w-3/5 object-cover opacity-35 lg:block"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070B12] via-[#070B12]/90 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <Badge variant="cobalt" icon={<Microscope className="h-3.5 w-3.5" />}>
                Scientific Methodology First
              </Badge>
              <h2
                className="text-3xl font-semibold tracking-tight text-[#F4F7FC] sm:text-4xl lg:text-5xl"
                style={{ fontFamily: 'var(--font-serif-editorial)' }}
              >
                Transparent Classification.
                <br />
                Never Black-Box Certainty.
              </h2>
              <p className="max-w-2xl text-[15px] leading-relaxed text-[#9BA9BD] sm:text-[17px]">
                Every ranked output comes from real supervised machine learning pipelines
                benchmarked on held-out clinical splits. Uncalibrated scores are paired with
                explicit feature overlaps and abstention guards when symptom signals are sparse.
              </p>

              <div className="grid gap-4 pt-2 sm:grid-cols-2">
                {WORKFLOW_STEPS.map((step) => (
                  <SpotlightCard key={step.num} className="rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <span
                        className="text-sm font-semibold text-[#7B9CFF] tabular-nums"
                        style={{ fontFamily: 'var(--font-mono-tech)' }}
                      >
                        STEP {step.num}
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#36D6C0]" aria-hidden="true" />
                    </div>
                    <h3 className="mt-3 font-display text-base font-semibold text-[#F4F7FC]">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#9BA9BD]">
                      {step.body}
                    </p>
                  </SpotlightCard>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="clinical-glass-strong relative overflow-hidden rounded-3xl p-4 sm:p-6">
                <div className="relative h-72 w-full overflow-hidden rounded-2xl bg-[#05070B]">
                  <img
                    src={cardioImg}
                    alt="Sculptural translucent pulmonary and cardiac core illustration"
                    loading="lazy"
                    className="masked-biophotonic h-full w-full object-contain opacity-90"
                  />
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[rgba(148,163,184,0.14)] pt-4 text-xs text-[#9BA9BD]">
                  <span
                    className="tracking-[0.16em] text-[#36D6C0] uppercase"
                    style={{ fontFamily: 'var(--font-mono-tech)' }}
                  >
                    SYSTEM ARCHITECTURE
                  </span>
                  <Link
                    to="/diseases"
                    className="inline-flex items-center gap-1 font-semibold text-[#7B9CFF] hover:text-[#36D6C0]"
                  >
                    <span>Explore Atlas</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* Optical Conduit & Live WebGL Diagnostic Architecture Band */}
      <RevealSection
        className="border-t border-[rgba(148,163,184,0.14)] bg-[#090D14] py-20 text-[#F4F7FC] sm:py-28"
      >
        <div id="how-it-works" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 sm:px-8 lg:px-12">
          <div className="clinical-glass-strong grid gap-8 rounded-3xl p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <NeuralPipelineConduit />
            </div>

            <div className="relative flex h-64 items-center justify-center rounded-2xl border border-[rgba(148,163,184,0.14)] bg-[#05070B]/95 lg:col-span-4">
              <Suspense fallback={<div className="h-full w-full animate-pulse rounded-2xl bg-[#101722]" />}>
                <OrbitalScanner3D />
              </Suspense>
              <span
                className="pointer-events-none absolute bottom-3 left-4 text-[10px] tracking-[0.18em] text-[#9BA9BD] uppercase"
                style={{ fontFamily: 'var(--font-mono-tech)' }}
              >
                BLOOM TELEMETRY CORE
              </span>
            </div>
          </div>

          {/* Responsible AI + Non-Delayed Emergency Banner */}
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <SpotlightCard className="flex items-start gap-4 rounded-2xl p-6">
              <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#7B9CFF]" aria-hidden="true" />
              <div className="space-y-1.5">
                <h3 className="font-display text-base font-semibold text-[#F4F7FC]">
                  Responsible AI &amp; Uncalibrated Transparency
                </h3>
                <p className="text-sm leading-relaxed text-[#9BA9BD]">
                  MediCare exposes held-out evaluation splits openly and separates model
                  ranking scores from calibrated diagnostic probabilities, with explicit
                  low-signal abstention thresholds.
                </p>
              </div>
            </SpotlightCard>

            <div className="flex items-start gap-3.5 rounded-2xl border border-red-400/35 bg-red-950/30 p-6">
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

          {/* Final Editorial CTA */}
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
              <Link
                to="/symptom-checker"
                className="btn-light-sweep inline-flex h-12 items-center justify-center gap-2.5 rounded-2xl border border-[#7B9CFF]/60 bg-gradient-to-r from-[#7B9CFF] to-[#456BFF] px-6 text-sm font-semibold text-[#05070B] shadow-[0_0_24px_rgba(69,107,255,0.3)] transition-all duration-200 hover:shadow-[0_0_32px_rgba(123,156,255,0.48)] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B9CFF]"
              >
                <span>Start Symptom Analysis</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/diseases"
                className="inline-flex h-12 items-center justify-center rounded-2xl border border-[rgba(148,163,184,0.22)] bg-[rgba(20,30,44,0.55)] px-6 text-sm font-medium text-[#F4F7FC] backdrop-blur-md transition-all duration-200 hover:border-[#7B9CFF]/60 hover:bg-[rgba(123,156,255,0.1)]"
              >
                Explore Disease Library
              </Link>
            </div>
          </div>
        </div>
      </RevealSection>
    </PageTransition>
  )
}
