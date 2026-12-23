import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Lock, Microscope, ShieldAlert } from 'lucide-react'

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Select Symptoms',
    body: 'Choose from validated clinical categories or search specific symptoms in plain language.',
  },
  {
    num: '02',
    title: 'Immediate Red-Flag Check',
    body: 'Urgent warning signs are screened first before any educational condition matching runs.',
  },
  {
    num: '03',
    title: 'Review Possible Conditions',
    body: 'See up to five ranked educational possibilities with clear symptom overlaps.',
  },
  {
    num: '04',
    title: 'Prepare for Your Visit',
    body: 'Read trusted WHO/NHS summaries and export a clean note for your doctor.',
  },
]

const TRUST_PILLARS = [
  {
    icon: ShieldAlert,
    title: 'Safety-First Screening',
    body: 'Automatic red-flag detection highlights emergency symptoms before showing any predictions.',
  },
  {
    icon: Microscope,
    title: 'Transparent Matching',
    body: 'Every suggested condition shows exactly which of your selected symptoms contributed to it.',
  },
  {
    icon: Lock,
    title: 'Private by Default',
    body: 'Your symptom checks stay in your session. No ad tracking, no third-party data sharing.',
  },
]

export function HomePage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900">
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-6 pt-16 pb-20 md:pt-24 md:pb-28">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-xs">
            <span className="h-2 w-2 rounded-full bg-teal-600" />
            Educational Symptom &amp; Condition Reference
          </div>

          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl md:text-6xl md:leading-[1.1]">
            Understand your symptoms with{' '}
            <span className="font-serif font-normal italic text-blue-700">
              clarity and calm.
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
            MediCare helps you organize symptoms, check for urgent warning signs, and explore
            evidence-based condition summaries so you can have a more informed conversation with
            your doctor.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              to="/symptom-checker"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-6 py-3 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-800"
            >
              Start Symptom Check
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/diseases"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Browse Condition Library
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-teal-700" />
              No account required
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-teal-700" />
              WHO &amp; NHS aligned summaries
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-teal-700" />
              Not a medical diagnosis
            </span>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              How it works
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              A structured four-step clinical workflow
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-6 transition-colors hover:border-slate-300"
              >
                <span className="font-mono text-xs font-semibold text-blue-700">
                  {step.num}
                </span>
                <h3 className="mt-3 text-base font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Pillars */}
      <section className="border-t border-slate-200 bg-[#FAF9F6] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-8 md:grid-cols-3">
            {TRUST_PILLARS.map((pillar) => {
              const Icon = pillar.icon
              return (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{pillar.body}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Clinical Disclaimer */}
      <section className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-6xl px-6">
          <p className="text-xs leading-relaxed text-slate-500">
            <strong className="font-medium text-slate-700">Medical Disclaimer:</strong> MediCare
            is an educational reference tool and does not provide medical advice, diagnosis, or
            treatment. Always seek the advice of a qualified healthcare provider with any questions
            regarding a medical condition. If you are experiencing a medical emergency, call your
            local emergency services immediately.
          </p>
        </div>
      </section>
    </div>
  )
}
