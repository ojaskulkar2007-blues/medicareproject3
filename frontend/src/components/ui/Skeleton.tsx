import { cn } from '@/utils/cn'

interface SkeletonProps {
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-2xl border border-[rgba(148,163,184,0.1)] bg-gradient-to-r from-[#090D14] via-[#131C2B] to-[#090D14]',
        className,
      )}
      aria-hidden="true"
    />
  )
}
