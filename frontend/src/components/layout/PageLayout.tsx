import type { ReactNode } from 'react'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import type { AuthUser } from '@/types'

interface PageLayoutProps {
  user: AuthUser | null
  onLogout: () => void
  children: ReactNode
}

export function PageLayout({ user, onLogout, children }: PageLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-slate-900">
      <Navbar user={user} onLogout={onLogout} />
      <main id="main-content" className="flex-1 pt-16">
        {children}
      </main>
      <Footer />
    </div>
  )
}
