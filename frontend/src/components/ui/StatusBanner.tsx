import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react'
import { cn } from '@/utils/cn'

type BannerTone = 'info' | 'positive' | 'caution' | 'urgent'

interface StatusBannerProps {
  tone?: BannerTone
  title: string
  description: ReactNode
  action?: ReactNode
  className?: string
  live?: boolean
}

const TONE_MAP: Record<
  BannerTone,
  { container: string; iconColor: string; Icon: typeof Info }
> = {
  info: {
    container: 'border-[#7B9CFF]/35 bg-[#7B9CFF]/[0.1] text-[#F4F7FC]',
    iconColor: 'text-[#7B9CFF]',
    Icon: Info,
  },
  positive: {
    container: 'border-[#36D6C0]/35 bg-[#36D6C0]/[0.1] text-[#F4F7FC]',
    iconColor: 'text-[#36D6C0]',
    Icon: CheckCircle2,
  },
  caution: {
    container: 'border-amber-400/35 bg-amber-500/[0.1] text-[#F4F7FC]',
    iconColor: 'text-amber-300',
    Icon: AlertTriangle,
  },
  urgent: {
    container:
      'border-red-400/45 bg-red-950/55 text-red-50 shadow-[0_0_28px_rgba(239,68,68,0.16)]',
    iconColor: 'text-red-400',
    Icon: ShieldAlert,
  },
}

export function StatusBanner({
  tone = 'info',
  title,
  description,
  action,
  className,
  live = false,
}: StatusBannerProps) {
  const { container, iconColor, Icon } = TONE_MAP[tone]

  // Note: urgent safety notices never animate opacity/delay so warnings appear instantaneously
  return (
    <div
      role={tone === 'urgent' ? 'alert' : 'status'}
      aria-live={live ? 'assertive' : 'polite'}
      className={cn(
        'flex flex-col gap-3 rounded-2xl border p-4 backdrop-blur-md sm:flex-row sm:items-start sm:justify-between sm:p-5',
        container,
        className,
      )}
    >
      <div className="flex items-start gap-3.5">
        <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', iconColor)} aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-display text-sm font-bold text-[#F4F7FC] sm:text-base">
            {title}
          </p>
          <div className="text-xs leading-relaxed text-[#E2E8F0] sm:text-sm">
            {description}
          </div>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
