import type { ReactNode } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import type { AuthUser } from '@/types'

interface PageLayoutProps {
  children: ReactNode
  user: AuthUser | null
  onLogout?: () => void
}

export function PageLayout({ children, user, onLogout }: PageLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-porcelain text-deep-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-royal-cobalt focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-pure-white"
      >
        Skip to main content
      </a>
      <Navbar user={user} onLogout={onLogout} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  )
}
