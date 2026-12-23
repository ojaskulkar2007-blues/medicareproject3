import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowRight, LogOut, Menu, PhoneCall, User, X } from 'lucide-react'
import { BrandMark } from '@/components/ui/BrandMark'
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

  const emergencyInfo = EMERGENCY_NUMBERS[emergencyRegion] ?? EMERGENCY_NUMBERS.IN

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-slate-200 bg-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-blue-700 focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6"
      >
        <BrandMark size="sm" />

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => {
            const active =
              item.to === '/' ? pathname === '/' : pathname.startsWith(item.to)
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                  active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                )}
              >
                {item.label}
              </NavLink>
            )
          })}
        </div>

        {/* Right Utility & Primary CTA */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            to="/disclaimer"
            className="hidden items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-medium text-red-700 transition-colors hover:bg-red-100 xl:inline-flex"
            title="View emergency medical guidance"
          >
            <PhoneCall className="h-3 w-3 text-red-600" aria-hidden="true" />
            <span className="tabular-nums">Emergency: {emergencyInfo.number}</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/dashboard"
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                  pathname.startsWith('/dashboard') || pathname.startsWith('/profile')
                    ? 'border-blue-200 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
                )}
              >
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{user.full_name}</span>
              </Link>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">Sign out</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Sign in
            </Link>
          )}

          <Link
            to="/symptom-checker"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-800"
          >
            Check Symptoms
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition-colors hover:bg-slate-50 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-6 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                item.to === '/' ? pathname === '/' : pathname.startsWith(item.to)
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    active
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                  )}
                >
                  {item.label}
                </NavLink>
              )
            })}
          </div>

          <div className="mt-4 flex flex-col gap-2 border-t border-slate-200 pt-4">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700"
                >
                  <User className="h-4 w-4" />
                  Dashboard ({user.full_name})
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    onLogout()
                  }}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-left text-sm font-medium text-slate-600"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-700"
              >
                Sign in
              </Link>
            )}
            <Link
              to="/symptom-checker"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-blue-700 px-3 py-2 text-center text-sm font-medium text-white"
            >
              Start Symptom Check
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
