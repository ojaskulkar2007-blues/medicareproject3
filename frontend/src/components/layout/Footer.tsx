import { Link, useLocation } from 'react-router-dom'
import { BrandMark } from '@/components/ui/BrandMark'
import { Container } from '@/components/ui/Container'
import { cn } from '@/utils/cn'

const CURRENT_YEAR = new Date().getFullYear()

const TECH_STACK = [
  'React 19 + TypeScript',
  'Three.js WebGL',
  'Tailwind CSS',
  'Framer Motion',
  'FastAPI',
  'Scikit-learn',
  'SQLAlchemy + SQLite',
]

export function Footer() {
  const location = useLocation()
  const isHome = location.pathname === '/'

  return (
    <footer
      className={cn(
        'border-t text-pure-white',
        isHome ? 'border-white/10 bg-[#05070B]' : 'border-midnight-navy bg-midnight-navy',
      )}
    >
      <Container className="py-14 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <BrandMark variant="dark" size="md" />
            <p className="max-w-sm text-sm leading-relaxed text-white/75">
              MediCare is an educational healthcare awareness and machine learning
              exploration platform designed to help users understand symptom
              patterns and seek informed professional care.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {TECH_STACK.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-white/75"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="font-display text-xs font-bold tracking-[0.14em] text-mint uppercase">
                Platform
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/75">
                <li>
                  <Link to="/symptom-checker" className="hover:text-pure-white transition-colors">
                    Symptom Checker
                  </Link>
                </li>
                <li>
                  <Link to="/diseases" className="hover:text-pure-white transition-colors">
                    Disease Library
                  </Link>
                </li>
                <li>
                  <Link to="/analytics" className="hover:text-pure-white transition-colors">
                    ML Performance Analytics
                  </Link>
                </li>
                <li>
                  <Link to="/insights" className="hover:text-pure-white transition-colors">
                    Health Insights
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-pure-white transition-colors">
                    About & Methodology
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-xs font-bold tracking-[0.14em] text-mint uppercase">
                Account & Support
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/75">
                <li>
                  <Link to="/login" className="hover:text-pure-white transition-colors">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-pure-white transition-colors">
                    Create Optional Account
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="hover:text-pure-white transition-colors">
                    Analysis History
                  </Link>
                </li>
                <li>
                  <Link to="/settings" className="hover:text-pure-white transition-colors">
                    Privacy & Settings
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-pure-white transition-colors">
                    Feedback & Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-display text-xs font-bold tracking-[0.14em] text-mint uppercase">
                Safety & Governance
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/75">
                <li>
                  <Link to="/privacy" className="hover:text-pure-white transition-colors">
                    Privacy Notice
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-pure-white transition-colors">
                    Terms of Educational Use
                  </Link>
                </li>
                <li>
                  <Link to="/disclaimer" className="hover:text-pure-white transition-colors">
                    Medical Disclaimer
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 rounded-2xl border border-white/10 bg-dark-surface p-5 text-xs leading-relaxed text-white/75">
          <strong className="text-pure-white">Medical Disclaimer:</strong> MediCare is an
          educational prototype powered by supervised machine learning on publicly available
          clinical datasets. It is not a certified medical device, does not provide medical
          diagnoses, and must never replace evaluation by a qualified physician. If you
          experience severe chest pain, breathing difficulty, sudden neurological weakness,
          or loss of consciousness, call emergency services immediately (India:{' '}
          <strong className="text-mint">112</strong> / <strong className="text-mint">108</strong>).
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center">
          <p>© {CURRENT_YEAR} MediCare Educational Healthcare Intelligence Prototype.</p>
          <p>Understand Your Symptoms. Make Informed Health Decisions.</p>
        </div>
      </Container>
    </footer>
  )
}
