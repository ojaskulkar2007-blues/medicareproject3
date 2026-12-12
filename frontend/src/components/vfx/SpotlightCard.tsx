import { useRef, type HTMLAttributes, type PointerEvent, type ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  accentColor?: string
}

export function SpotlightCard({
  children,
  className,
  onPointerMove,
  ...props
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement | null>(null)

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (el) {
      const rect = el.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100
      const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100
      el.style.setProperty('--mouse-x', `${x.toFixed(1)}%`)
      el.style.setProperty('--mouse-y', `${y.toFixed(1)}%`)
    }
    onPointerMove?.(e)
  }

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      className={cn(
        'spotlight-surface clinical-glass rounded-3xl transition-all duration-300 hover:border-[#7B9CFF]/40 hover:shadow-[0_24px_60px_rgba(0,0,0,0.68),0_0_32px_rgba(69,107,255,0.12)]',
        className,
      )}
      {...props}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  )
}
