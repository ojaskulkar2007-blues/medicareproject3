import { motion, useReducedMotion } from 'framer-motion'
import { CLINICAL_EASE } from '@/animations/motion'

interface CircularScoreRingProps {
  value: number
  size?: number
  strokeWidth?: number
  accentColor?: string
  trackColor?: string
  label?: string
  sublabel?: string
}

export function CircularScoreRing({
  value,
  size = 76,
  strokeWidth = 6,
  accentColor = '#36D6C0',
  trackColor = 'rgba(148, 163, 184, 0.16)',
  label,
  sublabel,
}: CircularScoreRingProps) {
  const prefersReducedMotion = Boolean(useReducedMotion())
  const clamped = Math.min(100, Math.max(0, value))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (clamped / 100) * circumference

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90 transform"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={accentColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={prefersReducedMotion ? { strokeDashoffset: dashOffset } : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.85, ease: CLINICAL_EASE }}
          style={{
            filter: `drop-shadow(0 0 6px ${accentColor}66)`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-sm font-bold text-[#F4F7FC] tabular-nums leading-none">
          {label ?? `${Math.round(clamped)}%`}
        </span>
        {sublabel && (
          <span
            className="mt-0.5 text-[9px] text-[#9BA9BD] uppercase tracking-wider leading-none"
            style={{ fontFamily: 'var(--font-mono-tech)' }}
          >
            {sublabel}
          </span>
        )}
      </div>
    </div>
  )
}
