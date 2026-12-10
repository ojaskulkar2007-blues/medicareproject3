import { motion, useReducedMotion } from 'framer-motion'
import { Activity, Cpu, ShieldCheck, Sparkles } from 'lucide-react'

const NODES = [
  { id: 'resp', label: 'Respiratory', x: 18, y: 24, delay: 0 },
  { id: 'neuro', label: 'Neurological', x: 78, y: 20, delay: 0.4 },
  { id: 'cardio', label: 'Cardiovascular', x: 82, y: 74, delay: 0.8 },
  { id: 'meta', label: 'Symptom Vector', x: 16, y: 76, delay: 1.2 },
]

export function MedicalIntelligenceVisual() {
  const prefersReducedMotion = useReducedMotion()

  return (
    <div
      className="relative mx-auto flex h-[380px] w-full max-w-[540px] items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-dark-surface p-6 shadow-clinical sm:h-[440px]"
      aria-label="Abstract medical intelligence visualization showing symptom vectors connecting to machine learning triage analysis"
    >
      <div className="clinical-dark-grid absolute inset-0 opacity-70" aria-hidden="true" />

      {/* Ambient radial depth */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-royal-cobalt/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-medical-teal/20 blur-3xl"
        aria-hidden="true"
      />

      {/* Concentric diagnostic rings */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
        className="absolute h-72 w-72 rounded-full border border-dashed border-medical-teal/30 sm:h-84 sm:w-84"
        aria-hidden="true"
      />
      <motion.div
        animate={prefersReducedMotion ? undefined : { rotate: -360 }}
        transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
        className="absolute h-52 w-52 rounded-full border border-royal-cobalt/35 sm:h-60 sm:w-60"
        aria-hidden="true"
      />
      <div
        className="absolute h-36 w-36 rounded-full border border-white/15 bg-midnight-navy/70 backdrop-blur-md"
        aria-hidden="true"
      />

      {/* Connection filaments SVG */}
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="mc-filament" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#21A89A" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#355CEB" stopOpacity="0.7" />
          </linearGradient>
        </defs>
        {NODES.map((node) => (
          <g key={node.id}>
            <line
              x1="50"
              y1="50"
              x2={node.x}
              y2={node.y}
              stroke="url(#mc-filament)"
              strokeWidth="0.45"
              strokeDasharray="1.8 1.4"
            />
            <circle cx={node.x} cy={node.y} r="1.4" fill="#21A89A" />
          </g>
        ))}
        {/* Subtle calibration dots */}
        <circle cx="34" cy="36" r="0.6" fill="#FFFFFF" fillOpacity="0.45" />
        <circle cx="67" cy="34" r="0.6" fill="#21A89A" fillOpacity="0.6" />
        <circle cx="64" cy="68" r="0.6" fill="#355CEB" fillOpacity="0.7" />
        <circle cx="33" cy="64" r="0.6" fill="#FFFFFF" fillOpacity="0.4" />
      </svg>

      {/* Central Medical Intelligence Symbol */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : { scale: [1, 1.035, 1] }
        }
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-br from-midnight-navy via-deep-ink to-royal-cobalt/35 shadow-clinical"
      >
        <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none" aria-hidden="true">
          <path
            d="M24 10V38M10 24H38"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="24" cy="24" r="5" fill="#21A89A" />
        </svg>
        <span className="mt-1 font-editorial text-[10px] font-semibold tracking-[0.16em] text-mint uppercase">
          ML Engine
        </span>
      </motion.div>

      {/* Floating Info Panel: Top Left */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [-3, 3, -3] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-5 left-4 z-20 rounded-xl border border-white/15 bg-midnight-navy/88 px-3.5 py-2.5 backdrop-blur-md shadow-elevated sm:left-6"
      >
        <div className="flex items-center gap-2 text-xs font-medium text-mint">
          <Cpu className="h-3.5 w-3.5 text-medical-teal" aria-hidden="true" />
          <span>Multi-Model Inference</span>
        </div>
        <p className="mt-0.5 text-[11px] text-white/70">
          Tree • Forest • Bernoulli NB
        </p>
      </motion.div>

      {/* Floating Info Panel: Top Right */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [3, -3, 3] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-6 right-4 z-20 rounded-xl border border-white/15 bg-midnight-navy/88 px-3.5 py-2.5 backdrop-blur-md shadow-elevated sm:right-6"
      >
        <div className="flex items-center gap-2 text-xs font-medium text-ice-blue">
          <ShieldCheck className="h-3.5 w-3.5 text-royal-cobalt" aria-hidden="true" />
          <span>Red-Flag Guard</span>
        </div>
        <p className="mt-0.5 text-[11px] text-white/70">
          Pre-inference safety check
        </p>
      </motion.div>

      {/* Floating Info Panel: Bottom Left */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [2, -4, 2] }}
        transition={{ duration: 6.4, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-5 left-4 z-20 rounded-xl border border-white/15 bg-midnight-navy/88 px-3.5 py-2.5 backdrop-blur-md shadow-elevated sm:left-6"
      >
        <div className="flex items-center gap-2 text-xs font-medium text-pure-white">
          <Activity className="h-3.5 w-3.5 text-medical-teal" aria-hidden="true" />
          <span>Feature Encoding</span>
        </div>
        <p className="mt-0.5 text-[11px] text-white/70">
          Dataset-aligned binary vectors
        </p>
      </motion.div>

      {/* Floating Info Panel: Bottom Right */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [-2, 4, -2] }}
        transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute right-4 bottom-5 z-20 rounded-xl border border-white/15 bg-midnight-navy/88 px-3.5 py-2.5 backdrop-blur-md shadow-elevated sm:right-6"
      >
        <div className="flex items-center gap-2 text-xs font-medium text-mint">
          <Sparkles className="h-3.5 w-3.5 text-medical-teal" aria-hidden="true" />
          <span>Educational Scope</span>
        </div>
        <p className="mt-0.5 text-[11px] text-white/70">
          Transparent model scoring
        </p>
      </motion.div>
    </div>
  )
}
