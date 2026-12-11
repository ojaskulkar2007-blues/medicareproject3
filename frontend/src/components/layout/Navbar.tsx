import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, LogOut, Menu, PhoneCall, User, X } from 'lucide-react'
import { BrandMark } from '@/components/ui/BrandMark'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'
import type { AuthUser } from '@/types'
import { cn } from '@/utils/cn'
import { EMERGENCY_NUMBERS } from '@/utils/redFlagScreening'

interface NavbarProps {
  user: AuthUser | null
  onLogout: () => void
}

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/symptom-checker', label: 'Symptom Checker' },
  { to: '/diseases', label: 'Disease Library' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/insights', label: 'Health Insights' },
  { to: '/about', label: 'About' },
]

export function Navbar({ user, onLogout }: NavbarProps) {
  const { pathname } = useLocation()
  const { emergencyRegion } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const emergencyInfo = EMERGENCY_NUMBERS[emergencyRegion] ?? EMERGENCY_NUMBERS.IN

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-all duration-300',
        scrolled
          ? 'border-b border-[rgba(148,163,184,0.16)] bg-[#05070B]/88 shadow-[0_12px_36px_rgba(0,0,0,0.55)] backdrop-blur-xl'
          : 'border-b border-[rgba(148,163,184,0.08)] bg-[#05070B]/55 backdrop-blur-lg',
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-[#7B9CFF] focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-[#05070B]"
      >
        Skip to main content
      </a>

      {/* Main Navigation Row */}
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:h-[72px] sm:px-8 lg:px-12"
      >
        <BrandMark size="sm" />

        {/* Desktop Links with Animated Active Pill */}
        <div className="hidden items-center gap-1 rounded-full border border-[rgba(148,163,184,0.14)] bg-[#090D14]/75 p-1 lg:flex">
          {NAV_LINKS.map((item) => {
            const active =
              item.to === '/' ? pathname === '/' : pathname.startsWith(item.to)
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={cn(
                  'relative rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors',
                  active
                    ? 'text-[#F4F7FC]'
                    : 'text-[#9BA9BD] hover:text-[#F4F7FC]',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="global-nav-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 -z-10 rounded-full border border-[#7B9CFF]/35 bg-[#7B9CFF]/15 shadow-[0_0_16px_rgba(123,156,255,0.2)]"
                  />
                )}
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </div>

        {/* Right Utility & Primary CTA */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            to="/disclaimer"
            className="hidden items-center gap-1.5 rounded-full border border-red-400/25 bg-red-500/10 px-3 py-1 text-[11px] font-medium text-red-200 transition-colors hover:border-red-400/45 hover:bg-red-500/15 xl:inline-flex"
            title="View emergency medical guidance"
          >
            <PhoneCall className="h-3 w-3 text-red-400" aria-hidden="true" />
            <span className="tabular-nums">Emergency: {emergencyInfo.number}</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/dashboard"
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                  pathname.startsWith('/dashboard') ||
                    pathname.startsWith('/profile') ||
                    pathname.startsWith('/settings')
                    ? 'border-[#36D6C0]/45 bg-[#36D6C0]/15 text-[#F4F7FC]'
                    : 'border-[rgba(148,163,184,0.2)] bg-[#101722]/70 text-[#9BA9BD] hover:text-[#F4F7FC]',
                )}
              >
                <User className="h-3.5 w-3.5 text-[#36D6C0]" aria-hidden="true" />
                <span>{user.full_name.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={onLogout}
                aria-label="Sign out"
                className="rounded-full border border-[rgba(148,163,184,0.16)] p-2 text-[#9BA9BD] transition-colors hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-200 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/symptom-checker">
                <Button
                  variant="primary"
                  size="sm"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                >
                  Start Analysis
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Trigger (44px touch target) */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation-drawer"
          aria-label={mobileOpen ? 'Close menu' : 'Open navigation menu'}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[rgba(148,163,184,0.2)] bg-[#101722]/80 text-[#F4F7FC] transition-colors hover:border-[#7B9CFF]/50 lg:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Collapsible Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24 }}
            className="overflow-hidden border-t border-[rgba(148,163,184,0.16)] bg-[#090D14]/98 backdrop-blur-2xl lg:hidden"
          >
            <div className="space-y-3 px-5 py-5">
              <div className="grid gap-1.5">
                {NAV_LINKS.map((item) => {
                  const active =
                    item.to === '/' ? pathname === '/' : pathname.startsWith(item.to)
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors',
                        active
                          ? 'border border-[#7B9CFF]/40 bg-[#7B9CFF]/15 text-[#F4F7FC]'
                          : 'text-[#9BA9BD] hover:bg-white/[0.05] hover:text-[#F4F7FC]',
                      )}
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                    </Link>
                  )
                })}
              </div>

              <div className="border-t border-[rgba(148,163,184,0.14)] pt-4 space-y-2.5">
                <div className="flex items-center justify-between rounded-xl border border-red-400/25 bg-red-950/35 px-4 py-2.5 text-xs text-red-100">
                  <span className="flex items-center gap-2 font-medium">
                    <PhoneCall className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
                    Emergency ({emergencyInfo.label})
                  </span>
                  <strong className="tabular-nums">{emergencyInfo.number}</strong>
                </div>

                {user ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                      <Button variant="secondary" className="w-full" size="md">
                        Dashboard
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      className="w-full"
                      size="md"
                      onClick={() => {
                        setMobileOpen(false)
                        onLogout()
                      }}
                    >
                      Sign Out
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link to="/login" onClick={() => setMobileOpen(false)}>
                      <Button variant="outline" className="w-full" size="md">
                        Sign In
                      </Button>
                    </Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)}>
                      <Button variant="secondary" className="w-full" size="md">
                        Register
                      </Button>
                    </Link>
                  </div>
                )}

                <Link to="/symptom-checker" onClick={() => setMobileOpen(false)} className="block">
                  <Button
                    variant="primary"
                    className="w-full"
                    size="md"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Start Symptom Analysis
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
