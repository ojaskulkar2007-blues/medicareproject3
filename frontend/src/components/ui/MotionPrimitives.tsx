import type { ReactNode } from 'react'

export function PageTransition({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={className}>{children}</div>
}

export function RevealSection({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return <section className={className}>{children}</section>
}

export function StaggerGrid({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={className}>{children}</div>
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={className}>{children}</div>
}
