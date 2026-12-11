import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { AmbientMedicalBackdrop } from '@/components/vfx/AmbientMedicalBackdrop'
import type { AuthUser } from '@/types'
import { cn } from '@/utils/cn'

interface PageLayoutProps {
  user: AuthUser | null
  onLogout: () => void
  children: ReactNode
}

export function PageLayout({ user, onLogout, children }: PageLayoutProps) {
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <div className="relative flex min-h-screen flex-col bg-[#05070B] text-[#F4F7FC]">
      {!isHome && <AmbientMedicalBackdrop />}
      <Navbar user={user} onLogout={onLogout} />
      <main id="main-content" className={cn('relative z-10 flex-1', !isHome && 'pt-16 sm:pt-[72px]')}>
        {children}
      </main>
      <Footer />
    </div>
  )
}
