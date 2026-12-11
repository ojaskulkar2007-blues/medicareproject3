import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg'
  inverted?: boolean
  withTagline?: boolean
  to?: string
}

const SIZE_MAP = {
  sm: { box: 'h-8 w-8', text: 'text-base', sub: 'text-[9px]' },
  md: { box: 'h-10 w-10', text: 'text-lg', sub: 'text-[10px]' },
  lg: { box: 'h-12 w-12', text: 'text-2xl', sub: 'text-xs' },
}

export function BrandMark({
  size = 'md',
  inverted: _inverted,
  withTagline = false,
  to = '/',
}: BrandMarkProps) {
  const s = SIZE_MAP[size]
  void _inverted

  const inner = (
    <span className="inline-flex items-center gap-3 group">
      <span
        className={cn(
          'relative flex shrink-0 items-center justify-center rounded-xl border border-[#7B9CFF]/30 bg-gradient-to-br from-[#101722] to-[#090D14] shadow-[0_0_24px_rgba(69,107,255,0.22)] transition-all duration-300 group-hover:border-[#36D6C0]/55 group-hover:shadow-[0_0_32px_rgba(54,214,192,0.3)]',
          s.box,
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 40 40" className="h-3/4 w-3/4" fill="none">
          <path
            d="M20 4L33.856 12V28L20 36L6.144 28V12L20 4Z"
            stroke="url(#medicareHexGrad)"
            strokeWidth="1.6"
          />
          <circle
            cx="20"
            cy="20"
            r="10"
            stroke="#36D6C0"
            strokeOpacity="0.32"
            strokeWidth="1"
            strokeDasharray="2.5 2.5"
          />
          <path
            d="M20 12.5V27.5M12.5 20H27.5"
            stroke="#F4F7FC"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="20" cy="20" r="3" fill="#36D6C0" />
          <defs>
            <linearGradient id="medicareHexGrad" x1="6" y1="4" x2="34" y2="36" gradientUnits="userSpaceOnUse">
              <stop stopColor="#7B9CFF" />
              <stop offset="1" stopColor="#36D6C0" />
            </linearGradient>
          </defs>
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display font-bold tracking-[0.12em] text-[#F4F7FC] transition-colors group-hover:text-white',
            s.text,
          )}
        >
          MEDICARE
        </span>
        {withTagline && (
          <span
            className={cn(
              'mt-1 tracking-[0.18em] text-[#9BA9BD] uppercase',
              s.sub,
            )}
            style={{ fontFamily: 'var(--font-mono-tech)' }}
          >
            MEDICAL AI CORE
          </span>
        )}
      </span>
    </span>
  )

  return (
    <Link
      to={to}
      className="inline-flex items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7B9CFF]"
      aria-label="MediCare Home"
    >
      {inner}
    </Link>
  )
}
