import { Link } from 'react-router-dom'
import { Shield } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageTransition } from '@/components/ui/MotionPrimitives'

interface LegalPageProps {
  mode: 'privacy' | 'terms' | 'disclaimer'
}

const CONTENT = {
  privacy: {
    badge: 'Privacy Policy',
    title: 'Privacy & Data Minimization Notice',
    sections: [
      {
        heading: '1. Symptom Data Minimization',
        body: 'MediCare allows full use of the Symptom Checker without creating an account. We intentionally avoid collecting unnecessary sensitive identifiers such as age, biological sex, phone numbers, or national IDs.',
      },
      {
        heading: '2. Safe Application Logging',
        body: 'Server request logs record operational status codes and latency only—never raw symptom lists, user notes, or credentials.',
      },
      {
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
        heading: '1. Educational Purpose Only',
        body: 'MediCare is provided strictly as an educational machine learning demonstration and health awareness resource. It is not a medical device or clinical diagnostic service.',
      },
      {
        heading: '2. Responsible Usage',
        body: 'Users agree not to rely on MediCare outputs to initiate, alter, or stop medical treatment or delay emergency medical care.',
      },
      {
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
        heading: '1. Not a Medical Diagnosis',
        body: 'Ranked model outputs represent statistical similarity scores computed by machine learning classifiers on tabular dataset features—not confirmed diagnoses or calibrated probabilities.',
      },
      {
        heading: '2. Emergency Situations',
        body: 'Automated red-flag checks screen common emergency terms only and are not exhaustive. In any medical emergency, call local emergency services immediately (India: 112 / 108, US: 911, UK: 999, EU: 112, AU: 000).',
      },
      {
        heading: '3. Qualified Medical Advice',
        body: 'Always consult a licensed physician or qualified healthcare provider regarding symptoms, test results, or medical conditions.',
      },
    ],
  },
}

export function LegalPage({ mode }: LegalPageProps) {
  const doc = CONTENT[mode]
  return (
    <PageTransition>
      <div className="py-10 sm:py-14">
        <Container narrow className="space-y-6">
          <div className="space-y-2 border-b border-border-subtle pb-5">
            <Badge variant="cobalt" icon={<Shield className="h-3.5 w-3.5" />}>
              {doc.badge}
            </Badge>
            <h1 className="font-display text-3xl font-extrabold text-midnight-navy">
              {doc.title}
            </h1>
          </div>

          <div className="space-y-4">
            {doc.sections.map((sec) => (
              <Card key={sec.heading} surface="elevated" padding="lg" className="space-y-2">
                <h2 className="font-display text-lg font-bold text-midnight-navy">
                  {sec.heading}
                </h2>
                <p className="text-sm leading-relaxed text-slate-muted">{sec.body}</p>
              </Card>
            ))}
          </div>

          <div className="pt-2 text-xs text-slate-muted">
            <Link to="/settings" className="font-semibold text-royal-cobalt hover:underline">
              Manage Privacy & Settings →
            </Link>
          </div>
        </Container>
      </div>
    </PageTransition>
  )
}
