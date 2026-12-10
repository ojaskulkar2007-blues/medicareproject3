import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface ContainerProps {
  children: ReactNode
  className?: string
  narrow?: boolean
}

export function Container({ children, className, narrow = false }: ContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-4 sm:px-6 lg:px-10',
        narrow ? 'max-w-[1040px]' : 'max-w-[1380px] 2xl:max-w-[1560px]',
        className,
      )}
    >
      {children}
    </div>
  )
}
