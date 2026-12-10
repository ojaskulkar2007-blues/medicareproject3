import { cn } from '@/utils/cn'

interface BrandMarkProps {
  variant?: 'light' | 'dark'
  size?: 'sm' | 'md' | 'lg'
  showWordmark?: boolean
  className?: string
}

export function BrandMark({
  variant = 'light',
  size = 'md',
  showWordmark = true,
  className,
}: BrandMarkProps) {
  const iconSizes = {
    sm: 'h-8 w-8',
    md: 'h-9 w-9',
    lg: 'h-11 w-11',
  }

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  }

  const isDark = variant === 'dark'

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span
        className={cn(
          'relative inline-flex items-center justify-center rounded-xl transition-transform duration-300',
          iconSizes[size],
          isDark
            ? 'bg-white/10 ring-1 ring-white/15'
            : 'bg-midnight-navy shadow-card ring-1 ring-midnight-navy/10',
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 40 40" className="h-6 w-6" fill="none">
          <circle
            cx="20"
            cy="20"
            r="14"
            stroke="#21A89A"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
          <path
            d="M20 10V30M10 20H30"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="20" cy="20" r="3.6" fill="#21A89A" />
          <circle cx="30" cy="11" r="2.3" fill="#355CEB" />
        </svg>
      </span>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display font-extrabold tracking-tight',
              textSizes[size],
              isDark ? 'text-pure-white' : 'text-midnight-navy',
            )}
          >
            Medi<span className="text-medical-teal">Care</span>
          </span>
          <span
            className={cn(
              'font-editorial text-[10px] font-medium tracking-[0.14em] uppercase',
              isDark ? 'text-white/60' : 'text-slate-subtle',
            )}
          >
            Clinical Intelligence
          </span>
        </span>
      )}
    </span>
  )
}
