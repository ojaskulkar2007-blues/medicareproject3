import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export type BadgeVariant =
  | 'neutral'
  | 'cobalt'
  | 'teal'
  | 'positive'
  | 'caution'
  | 'urgent'
  | 'dark'

interface BadgeProps {
  variant?: BadgeVariant
  icon?: ReactNode
  children: ReactNode
  className?: string
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-soft-blue-grey text-deep-ink border-border-subtle',
  cobalt: 'bg-ice-blue text-royal-cobalt border-royal-cobalt/20',
  teal: 'bg-mint text-medical-teal-dark border-medical-teal/25',
  positive: 'bg-positive-bg text-positive border-emerald-200',
  caution: 'bg-caution-bg text-caution border-amber-200',
  urgent: 'bg-urgent-bg text-urgent border-red-200',
  dark: 'bg-white/10 text-pure-white border-white/15',
}

export function Badge({
  variant = 'neutral',
  icon,
  children,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium tracking-wide',
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {icon && <span className="shrink-0" aria-hidden="true">{icon}</span>}
      <span>{children}</span>
    </span>
  )
}
