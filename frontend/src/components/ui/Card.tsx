import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils/cn'

type CardSurface =
  | 'elevated'
  | 'glass'
  | 'subtle'
  | 'mint'
  | 'ice'
  | 'sand'
  | 'dark'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  surface?: CardSurface
  padding?: 'none' | 'sm' | 'md' | 'lg'
  interactive?: boolean
  children: ReactNode
}

const SURFACE_MAP: Record<CardSurface, string> = {
  elevated: 'bg-white border border-slate-200 shadow-xs text-slate-900',
  glass: 'bg-white border border-slate-200 shadow-xs text-slate-900',
  subtle: 'bg-[#FAF9F6] border border-slate-200 text-slate-900',
  mint: 'bg-teal-50 border border-teal-200 text-slate-900',
  ice: 'bg-blue-50 border border-blue-200 text-slate-900',
  sand: 'bg-amber-50 border border-amber-200 text-slate-900',
  dark: 'bg-slate-900 border border-slate-800 text-white',
}

const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
}

export function Card({
  surface = 'elevated',
  padding = 'md',
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl transition-colors',
        SURFACE_MAP[surface],
        PADDING_MAP[padding],
        interactive && 'hover:border-slate-300',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
