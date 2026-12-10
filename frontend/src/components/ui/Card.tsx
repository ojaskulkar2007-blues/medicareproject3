import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils/cn'

export type CardSurface =
  | 'elevated'
  | 'subtle'
  | 'dark'
  | 'sand'
  | 'mint'
  | 'ice'
  | 'outline'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  surface?: CardSurface
  padding?: 'none' | 'sm' | 'md' | 'lg'
  interactive?: boolean
  children: ReactNode
}

const SURFACE_CLASSES: Record<CardSurface, string> = {
  elevated: 'bg-pure-white border border-border-subtle shadow-card text-deep-ink',
  subtle: 'bg-soft-blue-grey border border-border-subtle/70 text-deep-ink',
  dark: 'bg-dark-surface border border-white/10 text-pure-white shadow-elevated',
  sand: 'bg-warm-sand border border-amber-900/10 text-deep-ink',
  mint: 'bg-mint border border-medical-teal/25 text-deep-ink',
  ice: 'bg-ice-blue border border-royal-cobalt/20 text-deep-ink',
  outline: 'bg-transparent border border-border-strong text-deep-ink',
}

const PADDING_CLASSES = {
  none: '',
  sm: 'p-4 sm:p-5',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
}

export function Card({
  surface = 'elevated',
  padding = 'md',
  interactive = false,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl transition-all duration-200',
        SURFACE_CLASSES[surface],
        PADDING_CLASSES[padding],
        interactive &&
          'hover:-translate-y-0.5 hover:shadow-elevated hover:border-royal-cobalt/35',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  )
}
