import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

type BadgeVariant = 'neutral' | 'cobalt' | 'teal' | 'positive' | 'caution' | 'urgent'

interface BadgeProps {
  variant?: BadgeVariant
  children: ReactNode
  className?: string
  icon?: ReactNode
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral:
    'bg-[#101722] text-[#9BA9BD] border-[rgba(148,163,184,0.2)]',
  cobalt:
    'bg-[#7B9CFF]/15 text-[#B4C8FF] border-[#7B9CFF]/35',
  teal:
    'bg-[#36D6C0]/14 text-[#6DF0DD] border-[#36D6C0]/35',
  positive:
    'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  caution:
    'bg-amber-500/15 text-amber-300 border-amber-400/35',
  urgent:
    'bg-red-500/18 text-red-200 border-red-400/45',
}

export function Badge({
  variant = 'neutral',
  children,
  className,
  icon,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium tracking-wide',
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {icon}
      <span>{children}</span>
    </span>
  )
}
