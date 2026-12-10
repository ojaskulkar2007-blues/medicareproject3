import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react'
import { cn } from '@/utils/cn'

export type BannerTone = 'info' | 'positive' | 'caution' | 'urgent'

interface StatusBannerProps {
  tone: BannerTone
  title: string
  description?: ReactNode
  action?: ReactNode
  className?: string
  live?: boolean
}

const TONE_CONFIG: Record<
  BannerTone,
  { wrapper: string; iconWrap: string; Icon: typeof Info }
> = {
  info: {
    wrapper: 'bg-ice-blue/80 border-royal-cobalt/25 text-midnight-navy',
    iconWrap: 'bg-royal-cobalt text-pure-white',
    Icon: Info,
  },
  positive: {
    wrapper: 'bg-positive-bg border-emerald-200 text-emerald-950',
    iconWrap: 'bg-positive text-pure-white',
    Icon: CheckCircle2,
  },
  caution: {
    wrapper: 'bg-caution-bg border-amber-300 text-amber-950',
    iconWrap: 'bg-caution text-pure-white',
    Icon: AlertTriangle,
  },
  urgent: {
    wrapper: 'bg-urgent-bg border-red-300 text-red-950 shadow-elevated',
    iconWrap: 'bg-urgent text-pure-white',
    Icon: ShieldAlert,
  },
}

/**
 * Displays clinical notices and emergency alerts immediately without animation delays.
 * Always pairs semantic color with icon and explicit text for WCAG 2.2 AA accessibility.
 */
export function StatusBanner({
  tone,
  title,
  description,
  action,
  className,
  live = false,
}: StatusBannerProps) {
  const { wrapper, iconWrap, Icon } = TONE_CONFIG[tone]

  return (
    <div
      role={tone === 'urgent' ? 'alert' : 'status'}
      aria-live={live ? (tone === 'urgent' ? 'assertive' : 'polite') : undefined}
      className={cn(
        'flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5',
        wrapper,
        className,
      )}
    >
      <div className="flex items-start gap-3.5">
        <span
          className={cn(
            'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
            iconWrap,
          )}
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <h3 className="font-display text-sm font-bold sm:text-base">{title}</h3>
          {description && (
            <div className="mt-1 text-sm leading-relaxed opacity-90">
              {description}
            </div>
          )}
        </div>
      </div>
      {action && <div className="shrink-0 sm:ml-4">{action}</div>}
    </div>
  )
}
