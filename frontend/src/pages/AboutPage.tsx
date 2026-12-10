import { Link } from 'react-router-dom'
import { ArrowRight, BrainCircuit, Database, Lock, ShieldAlert } from 'lucide-react'
import clinicalConsultImg from '@/assets/images/clinical-consultation.webp'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageTransition } from '@/components/ui/MotionPrimitives'

export function AboutPage() {
  return (
    <PageTransition>
      <div className="py-10 sm:py-14">
        <Container className="space-y-12">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <Badge variant="cobalt">About MediCare</Badge>
              <h1 className="font-display text-3xl font-extrabold text-midnight-navy sm:text-4xl">
                Transparent Clinical Intelligence, Designed for Public Health Literacy
              </h1>
              <p className="text-base leading-relaxed text-slate-muted">
                MediCare is an AI-based disease prediction and healthcare education prototype
                built to help users translate symptom patterns into clearer conversations with
                healthcare professionals—while exposing every dataset assumption, metric, and
                limitation openly.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/symptom-checker">
                  <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    Try Symptom Checker
                  </Button>
                </Link>
                <Link to="/analytics">
                  <Button variant="outline">View Real ML Metrics</Button>
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5">
              <img
                src={clinicalConsultImg}
                alt="Physician and patient having an informed conversation in a clinical setting"
                width={1344}
                height={756}
                className="rounded-3xl border border-border-subtle object-cover shadow-elevated"
              />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card surface="elevated" padding="lg" className="space-y-3">
              <Database className="h-6 w-6 text-royal-cobalt" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-midnight-navy">
                Dataset Provenance & Audit Discipline
              </h2>
              <p className="text-sm leading-relaxed text-slate-muted">
                The supervised ML pipeline is trained on the publicly available Mendeley Data{' '}
                <em>“Disease and symptoms dataset 2023”</em> (DOI:{' '}
                <code>10.17632/2cxccsxydc.1</code>, CC BY 4.0) via its MIT-licensed clean
                distribution. Before training, MediCare deduplicates identical rows, audits
                class frequencies, enforces stratified splitting to prevent data leakage, and
                documents sample limitations transparently.
              </p>
            </Card>

            <Card surface="elevated" padding="lg" className="space-y-3">
              <BrainCircuit className="h-6 w-6 text-medical-teal" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-midnight-navy">
                Responsible Machine Learning
              </h2>
              <p className="text-sm leading-relaxed text-slate-muted">
                MediCare trains and compares Decision Tree, Random Forest, and Bernoulli Naive
                Bayes classifiers on identical feature preprocessing pipelines. Scores are
                reported strictly as uncalibrated classifier rankings—not confirmed clinical
                disease probabilities—and low-signal inputs trigger an explicit abstention state.
              </p>
            </Card>

            <Card surface="sand" padding="lg" className="space-y-3">
              <ShieldAlert className="h-6 w-6 text-urgent" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-midnight-navy">
                Medical Safety First
              </h2>
              <p className="text-sm leading-relaxed text-deep-ink/85">
                Emergency red-flag screening runs independently of ML predictions. Selecting
                critical indicators like severe chest pain, breathing distress, sudden weakness,
                or fainting immediately displays urgent guidance and localized emergency contacts
                (including 112 / 108 in India).
              </p>
            </Card>

            <Card surface="elevated" padding="lg" className="space-y-3">
              <Lock className="h-6 w-6 text-midnight-navy" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-midnight-navy">
                Privacy & Minimalism
              </h2>
              <p className="text-sm leading-relaxed text-slate-muted">
                Core symptom analysis requires zero login or personal demographics. Optional
                accounts let users revisit educational summaries with Argon2 password hashing,
                server-side expiring sessions, full history clearing, and one-click deletion.
              </p>
            </Card>
          </div>
        </Container>
      </div>
    </PageTransition>
  )
}
