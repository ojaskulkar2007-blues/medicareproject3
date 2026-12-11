import { Link } from 'react-router-dom'
import { FileText, Shield } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageTransition } from '@/components/ui/MotionPrimitives'
import { cn } from '@/utils/cn'

interface LegalPageProps {
  mode: 'privacy' | 'terms' | 'disclaimer'
}

const CONTENT = {
  privacy: {
    badge: 'Privacy Policy',
    title: 'Privacy & Data Minimization Notice',
    sections: [
      {
        id: 'section-1',
        heading: '1. Symptom Data Minimization',
        body: 'MediCare allows full use of the Symptom Checker without creating an account. We intentionally avoid collecting unnecessary sensitive identifiers such as age, biological sex, phone numbers, or national IDs.',
      },
      {
        id: 'section-2',
        heading: '2. Safe Application Logging',
        body: 'Server request logs record operational status codes and latency only—never raw symptom lists, user notes, or credentials.',
      },
      {
        id: 'section-3',
        heading: '3. User Control',
        body: 'Signed-in users can clear their saved history or permanently delete their account and associated records anytime from Privacy & Settings.',
      },
    ],
  },
  terms: {
    badge: 'Terms of Use',
    title: 'Terms of Educational Platform Use',
    sections: [
      {
        id: 'section-1',
        heading: '1. Educational Purpose Only',
        body: 'MediCare is provided strictly as an educational machine learning demonstration and health awareness resource. It is not a medical device or clinical diagnostic service.',
      },
      {
        id: 'section-2',
        heading: '2. Responsible Usage',
        body: 'Users agree not to rely on MediCare outputs to initiate, alter, or stop medical treatment or delay emergency medical care.',
      },
      {
        id: 'section-3',
        heading: '3. Open Dataset Attribution',
        body: 'Model predictions reflect patterns present in public open-licensed datasets and carry documented coverage and class-imbalance limitations.',
      },
    ],
  },
  disclaimer: {
    badge: 'Medical Disclaimer',
    title: 'Medical Safety & ML Output Disclaimer',
    sections: [
      {
        id: 'section-1',
        heading: '1. Not a Medical Diagnosis',
        body: 'Ranked model outputs represent statistical similarity scores computed by machine learning classifiers on tabular dataset features—not confirmed diagnoses or calibrated probabilities.',
      },
      {
        id: 'section-2',
        heading: '2. Emergency Situations',
        body: 'Automated red-flag checks screen common emergency terms only and are not exhaustive. In any medical emergency, call local emergency services immediately (India: 112 / 108, US: 911, UK: 999, EU: 112, AU: 000).',
      },
      {
        id: 'section-3',
        heading: '3. Qualified Medical Advice',
        body: 'Always consult a licensed physician or qualified healthcare provider regarding symptoms, test results, or medical conditions.',
      },
    ],
  },
}

const DOC_TABS = [
  { mode: 'privacy', label: 'Privacy Policy', to: '/privacy' },
  { mode: 'terms', label: 'Terms of Use', to: '/terms' },
  { mode: 'disclaimer', label: 'Medical Disclaimer', to: '/disclaimer' },
] as const

export function LegalPage({ mode }: LegalPageProps) {
  const doc = CONTENT[mode]

  return (
    <PageTransition>
      <div className="py-10 sm:py-14">
        <Container className="space-y-8">
          {/* Header Banner */}
          <div className="clinical-glass flex flex-col justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-end sm:p-8">
            <div className="space-y-2.5">
              <Badge variant="cobalt" icon={<Shield className="h-3.5 w-3.5" />}>
                {doc.badge}
              </Badge>
              <h1 className="font-display text-3xl font-bold text-[#F4F7FC] sm:text-4xl">
                {doc.title}
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {DOC_TABS.map((tab) => (
                <Link
                  key={tab.mode}
                  to={tab.to}
                  className={cn(
                    'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                    mode === tab.mode
                      ? 'border-[#36D6C0]/55 bg-[#36D6C0]/15 text-[#6DF0DD]'
                      : 'border-[rgba(148,163,184,0.16)] bg-[#090D14] text-[#9BA9BD] hover:text-[#F4F7FC]',
                  )}
                >
                  {tab.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Table of Contents */}
            <aside className="lg:col-span-4">
              <Card surface="glass" padding="md" className="space-y-4 lg:sticky lg:top-24">
                <div className="flex items-center gap-2 text-[#F4F7FC]">
                  <FileText className="h-4 w-4 text-[#7B9CFF]" aria-hidden="true" />
                  <p className="font-display text-sm font-bold">Document Sections</p>
                </div>
                <nav aria-label="Document table of contents" className="space-y-1.5">
                  {doc.sections.map((sec) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      className="block rounded-xl border border-transparent px-3 py-2 text-xs font-medium text-[#9BA9BD] transition-colors hover:border-[rgba(148,163,184,0.16)] hover:bg-[#090D14] hover:text-[#F4F7FC]"
                    >
                      {sec.heading}
                    </a>
                  ))}
                </nav>
                <div className="border-t border-[rgba(148,163,184,0.14)] pt-3 text-xs">
                  <Link
                    to="/settings"
                    className="font-semibold text-[#36D6C0] hover:underline"
                  >
                    Manage Privacy &amp; Settings →
                  </Link>
                </div>
              </Card>
            </aside>

            {/* Readable Glass Document Body */}
            <div className="space-y-5 lg:col-span-8">
              {doc.sections.map((sec) => (
                <Card
                  key={sec.id}
                  id={sec.id}
                  surface="glass"
                  padding="lg"
                  className="scroll-mt-24 space-y-2.5"
                >
                  <h2 className="font-display text-xl font-bold text-[#F4F7FC]">
                    {sec.heading}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#E2E8F0] sm:text-base">
                    {sec.body}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </Container>
      </div>
    </PageTransition>
  )
}
