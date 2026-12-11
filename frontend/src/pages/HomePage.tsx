import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  Cpu,
  Database,
  FileSearch,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react'
import { CapabilitySection } from '@/components/cinematic/CapabilitySection'
import { ExperiencePreloader } from '@/components/cinematic/ExperiencePreloader'
import { ScrollExperience } from '@/components/cinematic/ScrollExperience'
import { PageTransition, RevealSection } from '@/components/ui/MotionPrimitives'

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Select Symptoms',
    body: 'Search across validated clinical categories and add symptoms alongside duration and severity context.',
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
    body: 'Review verified disease summaries, warning guidance, and export an educational visit summary.',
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

    // Confirm font readiness with bounded safety fallback so preloader never hangs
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
    }, 1600)

    return () => {
      active = false
      window.clearTimeout(safetyTimer)
    }
  }, [prefersReducedMotion])

  const isExperienceReady = sceneReady && fontsReady

  return (
    <PageTransition className="bg-[#05070B] text-white">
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

      {/* How MediCare Works — Obsidian Editorial Grid */}
      <RevealSection className="border-t border-white/10 bg-[#0B1220] py-20 text-white sm:py-28">
        <div id="how-it-works" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl space-y-4">
            <p
              className="text-[11px] font-medium tracking-[0.22em] text-[#6D8CFF] uppercase"
              style={{ fontFamily: 'var(--font-mono-tech)' }}
            >
              HOW MEDICARE WORKS
            </p>
            <h2
              className="text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl"
              style={{ fontFamily: 'var(--font-serif-editorial)' }}
            >
              Structured Clinical Workflow.
            </h2>
            <p className="text-[15px] leading-relaxed text-[#A1A1AA] sm:text-[17px]">
              Four transparent stages designed to keep urgent safety screening independent
              and machine learning outputs clearly contextualized.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.num}
                className="obsidian-glass flex h-full flex-col justify-between rounded-2xl p-6 transition-colors duration-200 hover:border-[#35C6B0]/40"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="text-xl font-semibold text-[#6D8CFF] tabular-nums"
                      style={{ fontFamily: 'var(--font-mono-tech)' }}
                    >
                      {step.num}
                    </span>
                    <span className="h-2 w-2 rounded-full bg-[#35C6B0]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-white">{step.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">{step.body}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Transparent ML Architecture Strip */}
          <div className="mt-14 rounded-3xl border border-white/10 bg-[#05070B]/85 p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p
                  className="text-[11px] tracking-[0.2em] text-[#35C6B0] uppercase"
                  style={{ fontFamily: 'var(--font-mono-tech)' }}
                >
                  MACHINE LEARNING ARCHITECTURE
                </p>
                <h3
                  className="mt-2 text-2xl font-semibold text-white sm:text-3xl"
                  style={{ fontFamily: 'var(--font-serif-editorial)' }}
                >
                  From Validated Input to Ranked Possibilities
                </h3>
              </div>
              <Link
                to="/analytics"
                className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#B8C9E8] uppercase hover:text-[#35C6B0]"
                style={{ fontFamily: 'var(--font-mono-tech)' }}
              >
                <span>INSPECT MODEL METRICS</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-7 grid gap-4 md:grid-cols-5">
              {PIPELINE_STAGES.map((stage, idx) => {
                const Icon = stage.icon
                return (
                  <div
                    key={stage.label}
                    className="rounded-2xl border border-white/10 bg-[#18243A]/45 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="h-4 w-4 text-[#35C6B0]" aria-hidden="true" />
                      <span
                        className="text-[10px] text-[#A1A1AA]"
                        style={{ fontFamily: 'var(--font-mono-tech)' }}
                      >
                        0{idx + 1}
                      </span>
                    </div>
                    <p className="mt-3 text-sm font-semibold text-white">{stage.label}</p>
                    <p className="mt-1 text-xs text-[#A1A1AA]">{stage.sub}</p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Independent Emergency & Educational Notice */}
          <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-2xl border border-red-400/25 bg-red-950/20 p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
              <div className="space-y-1 text-xs leading-relaxed text-[#B8C9E8] sm:text-sm">
                <p className="font-semibold text-white">
                  Educational Information Only — Not a Medical Diagnosis
                </p>
                <p>
                  MediCare never replaces qualified clinical evaluation. For severe chest
                  pain, breathing difficulty, sudden weakness, or fainting, contact emergency
                  services immediately (India: <strong className="text-white">112 / 108</strong>{' '}
                  • International: 911 / 999).
                </p>
              </div>
            </div>
            <Link
              to="/symptom-checker"
              className="shrink-0 rounded-full border border-white/20 bg-white/[0.06] px-5 py-2.5 text-xs font-medium tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#35C6B0] hover:text-[#05070B]"
              style={{ fontFamily: 'var(--font-mono-tech)' }}
            >
              START ANALYSIS
            </Link>
          </div>
        </div>
      </RevealSection>
    </PageTransition>
  )
}
