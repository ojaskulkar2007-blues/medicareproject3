import { AnimatePresence, motion } from 'framer-motion'

interface ExperiencePreloaderProps {
  progress: number
  isReady: boolean
  reducedMotion: boolean
}

export function ExperiencePreloader({
  progress,
  isReady,
  reducedMotion,
}: ExperiencePreloaderProps) {
  const clamped = Math.min(100, Math.max(0, Math.round(progress)))

  return (
    <AnimatePresence>
      {!isReady && (
        <motion.div
          key="medicare-preloader"
          role="status"
          aria-live="polite"
          aria-label={`Loading MediCare 3D experience, ${clamped}%`}
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: reducedMotion ? 0.05 : 0.35, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#05070B] px-6 text-white"
        >
          {/* Ambient cobalt/teal glow */}
          <div
            className="pointer-events-none absolute h-80 w-80 rounded-full bg-[#6D8CFF]/15 blur-[110px]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute translate-x-16 translate-y-12 h-64 w-64 rounded-full bg-[#35C6B0]/12 blur-[100px]"
            aria-hidden="true"
          />

          <div className="relative z-10 flex w-full max-w-xs flex-col items-center text-center">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04] shadow-[0_0_32px_rgba(109,140,255,0.22)]">
              <svg viewBox="0 0 40 40" className="h-7 w-7" fill="none" aria-hidden="true">
                <circle
                  cx="20"
                  cy="20"
                  r="14"
                  stroke="#35C6B0"
                  strokeOpacity="0.5"
                  strokeWidth="1.4"
                />
                <path
                  d="M20 11V29M11 20H29"
                  stroke="#FFFFFF"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <circle cx="20" cy="20" r="3.4" fill="#35C6B0" />
              </svg>
            </div>

            <span
              className="text-2xl font-semibold tracking-[0.28em] text-white"
              style={{ fontFamily: 'var(--font-serif-editorial)' }}
            >
              MEDICARE
            </span>

            <p
              className="mt-3 text-[11px] tracking-[0.22em] text-[#B8C9E8]/80 uppercase"
              style={{ fontFamily: 'var(--font-mono-tech)' }}
            >
              INITIALIZING MEDICAL INTELLIGENCE
            </p>

            {/* Thin progress bar */}
            <div className="mt-6 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-gradient-to-r from-[#6D8CFF] to-[#35C6B0] transition-all duration-200 ease-out"
                style={{ width: `${clamped}%` }}
              />
            </div>

            <div
              className="mt-3 flex w-full items-center justify-between text-[11px] text-[#A1A1AA] tabular-nums"
              style={{ fontFamily: 'var(--font-mono-tech)' }}
            >
              <span>WEBGL CORE</span>
              <span className="text-[#35C6B0]">{clamped}%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
