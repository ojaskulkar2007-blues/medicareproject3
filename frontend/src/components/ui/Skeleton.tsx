import { cn } from '@/utils/cn'

interface SkeletonProps {
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-xl bg-soft-blue-grey/90',
        className,
      )}
      aria-hidden="true"
    />
  )
}
