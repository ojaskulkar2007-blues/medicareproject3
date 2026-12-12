import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  Cpu,
  Database,
  FileSearch,
  Stethoscope,
} from 'lucide-react'
import { CLINICAL_EASE } from '@/animations/motion'

const PIPELINE_STAGES = [
  {
    code: '01',
    label: 'Input',
    sub: 'Validated Symptom Set',
    detail: '328 curated vocabulary features screened independently',
    icon: FileSearch,
    accent: '#7B9CFF',
  },
  {
    code: '02',
    label: 'Preprocessing',
    sub: 'Binary Feature Vector',
    detail: 'Normalized schema prevents train-inference skew',
    icon: Database,
    accent: '#59A6FF',
  },
  {
    code: '03',
    label: 'Classification',
    sub: 'Tree / Forest / Bernoulli NB',
    detail: 'Evaluated on held-out stratified clinical split',
    icon: Cpu,
    accent: '#36D6C0',
  },
  {
    code: '04',
    label: 'Ranking',
    sub: 'Score & Abstention Guard',
    detail: 'Low-signal threshold triggers explicit abstention',
    icon: Activity,
    accent: '#7B9CFF',
  },
  {
    code: '05',
    label: 'Results',
    sub: 'Educational Guidance',
    detail: 'Condition summaries & doctor preparation note',
    icon: Stethoscope,
    accent: '#36D6C0',
  },
]

export function NeuralPipelineConduit() {
  const prefersReducedMotion = Boolean(useReducedMotion())

  return (
    <div className="relative space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p
            className="text-[11px] tracking-[0.22em] text-[#36D6C0] uppercase"
            style={{ fontFamily: 'var(--font-mono-tech)' }}
          >
            OPTICAL INFERENCE ARCHITECTURE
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
          className="inline-flex items-center gap-2 rounded-full border border-[rgba(148,163,184,0.18)] bg-[#090D14]/80 px-4 py-2 text-xs font-medium tracking-[0.14em] text-[#7B9CFF] uppercase transition-all hover:border-[#36D6C0]/50 hover:text-[#36D6C0]"
          style={{ fontFamily: 'var(--font-mono-tech)' }}
        >
          <span>Inspect Model Metrics</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Optical Fiber Conduit Rail (desktop) */}
      <div className="relative hidden lg:block" aria-hidden="true">
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-[rgba(148,163,184,0.16)]">
          {!prefersReducedMotion && (
            <motion.div
              className="h-full w-1/3 bg-gradient-to-r from-transparent via-[#36D6C0] to-[#7B9CFF]"
              animate={{ x: ['-100%', '350%'] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'linear' }}
            />
          )}
        </div>
      </div>

      <div className="relative grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        {PIPELINE_STAGES.map((stage, idx) => {
          const Icon = stage.icon
          return (
            <motion.div
              key={stage.label}
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
              whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.42, delay: idx * 0.06, ease: CLINICAL_EASE }}
              className="group relative rounded-2xl border border-[rgba(148,163,184,0.14)] bg-[#05070B]/85 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#7B9CFF]/45 hover:bg-[#0B111C]"
            >
              <div className="flex items-center justify-between">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#101722] transition-transform duration-300 group-hover:scale-110"
                  style={{ color: stage.accent }}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span
                  className="text-[10px] tracking-[0.16em] text-[#64748B]"
                  style={{ fontFamily: 'var(--font-mono-tech)' }}
                >
                  STAGE {stage.code}
                </span>
              </div>
              <p className="mt-3.5 font-display text-sm font-semibold text-[#F4F7FC]">
                {stage.label}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#7B9CFF]">{stage.sub}</p>
              <p className="mt-2 text-[11px] leading-relaxed text-[#9BA9BD]">
                {stage.detail}
              </p>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
