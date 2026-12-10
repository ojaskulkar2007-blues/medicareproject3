import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, ShieldAlert, User, X } from 'lucide-react'
import { BrandMark } from '@/components/ui/BrandMark'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { cn } from '@/utils/cn'
import type { AuthUser } from '@/types'

const CENTER_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/symptom-checker', label: 'Symptom Checker' },
  { to: '/diseases', label: 'Disease Library' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/about', label: 'About' },
]

interface NavbarProps {
  user: AuthUser | null
  onLogout?: () => void
}

export function Navbar({ user, onLogout }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle/80 bg-porcelain/90 backdrop-blur-md">
      {/* Subtle non-intrusive clinical safety strip */}
      <div className="border-b border-border-subtle/60 bg-midnight-navy text-pure-white">
        <Container className="flex flex-wrap items-center justify-between gap-2 py-1.5 text-xs">
          <p className="flex items-center gap-2 text-white/85">
            <ShieldAlert className="h-3.5 w-3.5 text-medical-teal shrink-0" aria-hidden="true" />
            <span>
              Educational ML awareness prototype — not a medical diagnosis.
            </span>
          </p>
          <p className="text-white/75">
            Medical emergency? India: <strong className="text-mint">112</strong> /{' '}
            <strong className="text-mint">108</strong> • International: 911 / 999
          </p>
        </Container>
      </div>

      <Container>
        <div className="flex h-16 items-center justify-between gap-4 sm:h-18">
          <Link
            to="/"
            className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-cobalt"
            aria-label="MediCare Home"
          >
            <BrandMark variant="light" size="md" />
          </Link>

          {/* Center Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 rounded-2xl border border-border-subtle/80 bg-pure-white/85 p-1 shadow-xs lg:flex"
          >
            {CENTER_LINKS.map((item) => {
              const isActive =
                item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to)
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={cn(
                    'relative rounded-xl px-3.5 py-2 text-sm font-medium transition-colors duration-150',
                    isActive
                      ? 'text-midnight-navy'
                      : 'text-slate-muted hover:text-midnight-navy',
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-soft-blue-grey"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </NavLink>
              )
            })}
          </nav>

          {/* Right Auth / CTA */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <Link
              to="/insights"
              className="rounded-xl px-3 py-2 text-sm font-medium text-slate-muted transition-colors hover:bg-soft-blue-grey hover:text-midnight-navy"
            >
              Health Insights
            </Link>
            {user ? (
              <div className="flex items-center gap-2">
                <Link to="/dashboard">
                  <Button variant="outline" size="sm" leftIcon={<User className="h-4 w-4" />}>
                    Dashboard
                  </Button>
                </Link>
                {onLogout && (
                  <Button variant="ghost" size="sm" onClick={onLogout}>
                    Sign out
                  </Button>
                )}
              </div>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/symptom-checker">
                  <Button variant="primary" size="sm">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-pure-white text-midnight-navy lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </Container>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-border-subtle bg-pure-white lg:hidden"
          >
            <Container className="space-y-1 py-4">
              {CENTER_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'block rounded-xl px-4 py-2.5 text-sm font-medium',
                      isActive
                        ? 'bg-ice-blue text-royal-cobalt'
                        : 'text-deep-ink hover:bg-soft-blue-grey',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/insights"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'block rounded-xl px-4 py-2.5 text-sm font-medium',
                    isActive
                      ? 'bg-ice-blue text-royal-cobalt'
                      : 'text-deep-ink hover:bg-soft-blue-grey',
                  )
                }
              >
                Health Insights
              </NavLink>
              <NavLink
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl px-4 py-2.5 text-sm font-medium text-deep-ink hover:bg-soft-blue-grey"
              >
                Contact & Feedback
              </NavLink>
              <div className="mt-3 flex flex-col gap-2 border-t border-border-subtle pt-3">
                {user ? (
                  <>
                    <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                      <Button variant="secondary" className="w-full">
                        User Dashboard
                      </Button>
                    </Link>
                    <Link to="/settings" onClick={() => setMobileOpen(false)}>
                      <Button variant="outline" className="w-full">
                        Privacy & Settings
                      </Button>
                    </Link>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link to="/login" onClick={() => setMobileOpen(false)}>
                      <Button variant="outline" className="w-full">
                        Login
                      </Button>
                    </Link>
                    <Link to="/symptom-checker" onClick={() => setMobileOpen(false)}>
                      <Button variant="primary" className="w-full">
                        Get Started
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
