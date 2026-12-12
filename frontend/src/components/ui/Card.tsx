import { useRef, type HTMLAttributes, type PointerEvent, type ReactNode } from 'react'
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
  elevated:
    'bg-[#101722]/90 backdrop-blur-xl border border-[rgba(148,163,184,0.14)] shadow-[0_12px_36px_rgba(0,0,0,0.5)] text-[#F4F7FC]',
  glass:
    'bg-[rgba(16,23,34,0.6)] backdrop-blur-xl border border-[rgba(148,163,184,0.15)] shadow-[0_16px_44px_rgba(0,0,0,0.58),inset_0_1px_0_rgba(244,247,252,0.05)] text-[#F4F7FC]',
  subtle:
    'bg-[#090D14]/90 border border-[rgba(148,163,184,0.12)] text-[#F4F7FC]',
  mint:
    'bg-[#36D6C0]/[0.08] backdrop-blur-md border border-[#36D6C0]/30 text-[#F4F7FC]',
  ice:
    'bg-[#7B9CFF]/[0.09] backdrop-blur-md border border-[#7B9CFF]/30 text-[#F4F7FC]',
  sand:
    'bg-amber-500/[0.08] backdrop-blur-md border border-amber-400/25 text-[#F4F7FC]',
  dark:
    'bg-[#05070B]/95 border border-[rgba(148,163,184,0.14)] text-[#F4F7FC]',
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
  onPointerMove,
  ...props
}: CardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null)

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (interactive && cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100
      const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100
      cardRef.current.style.setProperty('--mouse-x', `${x.toFixed(1)}%`)
      cardRef.current.style.setProperty('--mouse-y', `${y.toFixed(1)}%`)
    }
    onPointerMove?.(e)
  }

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      className={cn(
        'relative rounded-2xl transition-all duration-300',
        SURFACE_MAP[surface],
        PADDING_MAP[padding],
        interactive &&
          'spotlight-surface hover:-translate-y-0.5 hover:border-[#7B9CFF]/45 hover:shadow-[0_20px_52px_rgba(0,0,0,0.68),0_0_28px_rgba(69,107,255,0.14)]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
