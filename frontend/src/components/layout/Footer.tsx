import { Link } from 'react-router-dom'
import { ExternalLink, PhoneCall, ShieldAlert } from 'lucide-react'
import { BrandMark } from '@/components/ui/BrandMark'

const STACK_TAGS = [
  'React',
  'TypeScript',
  'Three.js',
  'FastAPI',
  'Scikit-learn',
  'SQLAlchemy',
]

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[rgba(148,163,184,0.14)] bg-[#090D14]/95 text-[#9BA9BD] backdrop-blur-xl">
      <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Identity */}
          <div className="space-y-4 lg:col-span-4">
            <BrandMark size="md" withTagline />
            <p className="max-w-sm text-sm leading-relaxed text-[#9BA9BD]">
              MediCare is an AI-powered healthcare awareness platform combining machine learning
              symptom analysis, curated disease knowledge, and responsible medical guidance.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {STACK_TAGS.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border border-[rgba(148,163,184,0.14)] bg-[#101722] px-2.5 py-1 text-[11px] font-medium text-[#9BA9BD]"
                  style={{ fontFamily: 'var(--font-mono-tech)' }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Platform Links */}
          <div className="space-y-3 lg:col-span-2">
            <p
              className="text-[11px] font-semibold tracking-[0.2em] text-[#7B9CFF] uppercase"
              style={{ fontFamily: 'var(--font-mono-tech)' }}
            >
              Platform
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/symptom-checker" className="transition-colors hover:text-[#F4F7FC]">
                  Symptom Checker
                </Link>
              </li>
              <li>
                <Link to="/diseases" className="transition-colors hover:text-[#F4F7FC]">
                  Disease Library
                </Link>
              </li>
              <li>
                <Link to="/analytics" className="transition-colors hover:text-[#F4F7FC]">
                  ML Analytics
                </Link>
              </li>
              <li>
                <Link to="/insights" className="transition-colors hover:text-[#F4F7FC]">
                  Health Insights
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-[#F4F7FC]">
                  About MediCare
                </Link>
              </li>
            </ul>
          </div>

          {/* Account & Governance */}
          <div className="space-y-3 lg:col-span-3">
            <p
              className="text-[11px] font-semibold tracking-[0.2em] text-[#36D6C0] uppercase"
              style={{ fontFamily: 'var(--font-mono-tech)' }}
            >
              Governance & Account
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/privacy" className="transition-colors hover:text-[#F4F7FC]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition-colors hover:text-[#F4F7FC]">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link to="/disclaimer" className="transition-colors hover:text-[#F4F7FC]">
                  Medical Disclaimer
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-[#F4F7FC]">
                  Feedback & Contact
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="transition-colors hover:text-[#F4F7FC]">
                  Member Workspace
                </Link>
              </li>
            </ul>
          </div>

          {/* Medical Safety Notice */}
          <div className="space-y-3 lg:col-span-3">
            <div className="rounded-2xl border border-red-400/25 bg-red-950/25 p-4 text-xs leading-relaxed text-red-100/90">
              <div className="mb-1.5 flex items-center gap-2 font-semibold text-white">
                <ShieldAlert className="h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
                <span>Educational Prototype Only</span>
              </div>
              <p>
                MediCare does not diagnose medical conditions or replace qualified physicians.
              </p>
              <div className="mt-2.5 flex items-center gap-1.5 border-t border-red-400/20 pt-2.5 text-white">
                <PhoneCall className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
                <span>Emergency (India): 112 / 108</span>
              </div>
            </div>

            <a
              href="https://github.com/Om290908/MediCare"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9BA9BD] transition-colors hover:text-[#7B9CFF]"
            >
              <span>Inspect GitHub Source Repository</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[rgba(148,163,184,0.12)] pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center">
          <p>
            MediCare AI Healthcare Intelligence • Understand Your Symptoms. Make Informed Health Decisions.
          </p>
          <p
            className="text-[11px] tracking-wider uppercase"
            style={{ fontFamily: 'var(--font-mono-tech)' }}
          >
            NON-DIAGNOSTIC RESEARCH PLATFORM
          </p>
        </div>
      </div>
    </footer>
  )
}
