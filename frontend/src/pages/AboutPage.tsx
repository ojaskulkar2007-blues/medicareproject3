import { Link } from 'react-router-dom'
import { ArrowRight, BrainCircuit, Database, Lock, ShieldAlert } from 'lucide-react'
import clinicalDarkImg from '@/assets/images/about-clinical-dark.webp'
import labDarkImg from '@/assets/images/about-diagnostics-lab.webp'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageTransition } from '@/components/ui/MotionPrimitives'

export function AboutPage() {
  return (
    <PageTransition>
      {/* Editorial Asymmetric Hero Band */}
      <div className="relative overflow-hidden border-b border-[rgba(148,163,184,0.14)] bg-[#060910] py-12 sm:py-16">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <Badge variant="cobalt">About MediCare</Badge>
              <h1 className="font-display text-3xl font-bold text-[#F4F7FC] sm:text-4xl lg:text-5xl">
                Transparent Clinical Intelligence, Designed for Public Health Literacy
              </h1>
              <p className="text-base leading-relaxed text-[#9BA9BD]">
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

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-[rgba(148,163,184,0.2)] bg-[#05070B] shadow-[0_24px_60px_rgba(0,0,0,0.72)]">
                <img
                  src={clinicalDarkImg}
                  alt="Modern dark-lit clinical consultation room showing abstract medical scan review"
                  width={1344}
                  height={756}
                  className="aspect-video w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05070B]/75 via-transparent to-transparent" />
              </div>
            </div>
          </div>
        </Container>
      </div>

      <div className="py-12 sm:py-16">
        <Container className="space-y-12">
          <div className="grid gap-6 md:grid-cols-2">
            <Card surface="glass" padding="lg" interactive className="space-y-3">
              <Database className="h-6 w-6 text-[#7B9CFF]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[#F4F7FC]">
                Dataset Provenance &amp; Audit Discipline
              </h2>
              <p className="text-sm leading-relaxed text-[#9BA9BD]">
                The supervised ML pipeline is trained on the publicly available Mendeley Data{' '}
                <em>&ldquo;Disease and symptoms dataset 2023&rdquo;</em> (DOI:{' '}
                <code className="text-[#36D6C0]">10.17632/2cxccsxydc.1</code>, CC BY 4.0) via its MIT-licensed clean
                distribution. Before training, MediCare deduplicates identical rows, audits
                class frequencies, enforces stratified splitting to prevent data leakage, and
                documents sample limitations transparently.
              </p>
            </Card>

            <Card surface="glass" padding="lg" interactive className="space-y-3">
              <BrainCircuit className="h-6 w-6 text-[#36D6C0]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[#F4F7FC]">
                Responsible Machine Learning
              </h2>
              <p className="text-sm leading-relaxed text-[#9BA9BD]">
                MediCare trains and compares Decision Tree, Random Forest, and Bernoulli Naive
                Bayes classifiers on identical feature preprocessing pipelines. Scores are
                reported strictly as uncalibrated classifier rankings—not confirmed clinical
                disease probabilities—and low-signal inputs trigger an explicit abstention state.
              </p>
            </Card>

            <Card surface="sand" padding="lg" interactive className="space-y-3">
              <ShieldAlert className="h-6 w-6 text-red-400" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[#F4F7FC]">
                Medical Safety First
              </h2>
              <p className="text-sm leading-relaxed text-[#E2E8F0]">
                Emergency red-flag screening runs independently of ML predictions. Selecting
                critical indicators like severe chest pain, breathing distress, sudden weakness,
                or fainting immediately displays urgent guidance and localized emergency contacts
                (including 112 / 108 in India).
              </p>
            </Card>

            <Card surface="glass" padding="lg" interactive className="space-y-3">
              <Lock className="h-6 w-6 text-[#7B9CFF]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[#F4F7FC]">
                Privacy &amp; Minimalism
              </h2>
              <p className="text-sm leading-relaxed text-[#9BA9BD]">
                Core symptom analysis requires zero login or personal demographics. Optional
                accounts let users revisit educational summaries with Argon2 password hashing,
                server-side expiring sessions, full history clearing, and one-click deletion.
              </p>
            </Card>
          </div>

          <div className="clinical-glass grid items-center gap-8 rounded-3xl p-6 sm:p-8 lg:grid-cols-12">
            <div className="overflow-hidden rounded-2xl border border-[rgba(148,163,184,0.18)] lg:col-span-5">
              <img
                src={labDarkImg}
                alt="Dark architectural biomedical research laboratory instrumentation"
                width={1344}
                height={756}
                loading="lazy"
                className="aspect-video w-full object-cover"
              />
            </div>
            <div className="space-y-3 lg:col-span-7">
              <Badge variant="teal">Clinical Engineering Standards</Badge>
              <h2 className="font-display text-2xl font-bold text-[#F4F7FC]">
                Built with Reproducible Open-Source Science
              </h2>
              <p className="text-sm leading-relaxed text-[#9BA9BD]">
                Every serialized model artifact records its training configuration, test split
                metrics, and known limitations in SQLite/SQLAlchemy metadata—never relying on
                opaque black-box scores or frontend simulation.
              </p>
            </div>
          </div>
        </Container>
      </div>
    </PageTransition>
  )
}
