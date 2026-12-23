import { Link } from 'react-router-dom'
import { BrandMark } from '@/components/ui/BrandMark'

const STACK_TAGS = ['React', 'TypeScript', 'FastAPI', 'Scikit-learn', 'SQLAlchemy']

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Identity */}
          <div className="space-y-4 lg:col-span-4">
            <BrandMark size="md" withTagline />
            <p className="max-w-sm text-sm leading-relaxed text-slate-600">
              MediCare is an educational healthcare reference platform combining machine learning
              symptom analysis, curated condition summaries, and responsible medical guidance.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {STACK_TAGS.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-600"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Platform Links */}
          <div className="space-y-3 lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Platform
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/symptom-checker" className="transition-colors hover:text-blue-700">
                  Symptom Checker
                </Link>
              </li>
              <li>
                <Link to="/diseases" className="transition-colors hover:text-blue-700">
                  Disease Library
                </Link>
              </li>
              <li>
                <Link to="/analytics" className="transition-colors hover:text-blue-700">
                  ML Analytics
                </Link>
              </li>
              <li>
                <Link to="/insights" className="transition-colors hover:text-blue-700">
                  Health Insights
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-blue-700">
                  About MediCare
                </Link>
              </li>
            </ul>
          </div>

          {/* Account & Governance */}
          <div className="space-y-3 lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Governance &amp; Account
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/privacy" className="transition-colors hover:text-blue-700">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition-colors hover:text-blue-700">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link to="/disclaimer" className="transition-colors hover:text-blue-700">
                  Medical Disclaimer
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-blue-700">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Emergency Note */}
          <div className="space-y-3 lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-red-700">
              Emergency
            </p>
            <p className="text-xs leading-relaxed text-slate-600">
              If you are experiencing severe chest pain, difficulty breathing, or sudden weakness,
              call your local emergency number immediately.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} MediCare. Educational reference only.</p>
          <p>Not a substitute for professional medical advice, diagnosis, or treatment.</p>
        </div>
      </div>
    </footer>
  )
}
