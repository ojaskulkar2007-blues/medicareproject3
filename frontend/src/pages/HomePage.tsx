import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Database,
  FileSearch,
  Lock,
  ShieldAlert,
  Sparkles,
  Stethoscope,
} from 'lucide-react'
import clinicalConsultImg from '@/assets/images/clinical-consultation.webp'
import medicalLabImg from '@/assets/images/medical-laboratory.webp'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import {
  PageTransition,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '@/components/ui/MotionPrimitives'
import { MedicalIntelligenceVisual } from '@/components/visuals/MedicalIntelligenceVisual'
import { CLINICAL_EASE } from '@/animations/motion'

const TRUST_CAPABILITIES = [
  {
    icon: BrainCircuit,
    title: 'Machine Learning Based',
    detail: 'Trained on verified tabular symptom-condition records using Scikit-learn.',
  },
  {
    icon: BarChart3,
    title: 'Transparent Predictions',
    detail: 'Uncalibrated model scores with matched feature attribution and metrics.',
  },
  {
    icon: BookOpen,
    title: 'Educational Health Information',
    detail: 'Curated disease profiles linked to established public health guidance.',
  },
  {
    icon: Lock,
    title: 'Privacy-Conscious Design',
    detail: 'Usable without an account, with minimal data collection and safe logs.',
  },
]

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Select Symptoms',
    body: 'Search across validated clinical categories and add symptoms along with duration and severity context.',
  },
  {
    num: '02',
    title: 'Process Your Input',
    body: 'Independent emergency red-flag screening runs immediately while symptoms encode into binary ML features.',
  },
  {
    num: '03',
    title: 'Explore Possible Conditions',
    body: 'Inspect up to five ranked educational predictions with matched symptom overlaps and model scores.',
  },
  {
    num: '04',
    title: 'Understand Your Next Steps',
    body: 'Review verified condition summaries, red-flag guidance, and export an educational visit prep summary.',
  },
]

const PIPELINE_STAGES = [
  { label: 'Input', sub: 'Validated Symptom Set', icon: FileSearch },
  { label: 'Preprocessing', sub: 'Binary Feature Vector', icon: Database },
  { label: 'Classification', sub: 'RF / Tree / Naive Bayes', icon: Cpu },
  { label: 'Ranking', sub: 'Score & Abstention Guard', icon: Activity },
  { label: 'Results', sub: 'Educational Guidance', icon: Stethoscope },
]

export function HomePage() {
  return (
    <PageTransition>
      {/* Hero Section — Asymmetric Editorial Composition */}
      <section className="relative overflow-hidden border-b border-border-subtle/70 bg-porcelain pt-10 pb-16 sm:pt-14 sm:pb-24">
        <div
          className="clinical-grid-pattern pointer-events-none absolute inset-0 opacity-65"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-ice-blue/70 blur-3xl"
          aria-hidden="true"
        />

        <Container className="relative z-10">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Editorial Content */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: CLINICAL_EASE }}
              className="space-y-7 lg:col-span-6"
            >
              <Badge variant="teal" icon={<Sparkles className="h-3.5 w-3.5" />}>
                Educational AI Healthcare Intelligence
              </Badge>

              <h1 className="font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-midnight-navy sm:text-5xl xl:text-[3.5rem]">
                Your Symptoms Deserve Better Understanding.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-muted sm:text-lg">
                Explore possible health conditions through intelligent symptom analysis
                powered by machine learning. Designed for clarity, transparency, and
                responsible health awareness.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link to="/symptom-checker">
                  <Button
                    variant="primary"
                    size="lg"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Start Symptom Analysis
                  </Button>
                </Link>
                <a href="#how-it-works">
                  <Button variant="outline" size="lg">
                    Explore How It Works
                  </Button>
                </a>
              </div>

              {/* Editorial Clinical Image Inset */}
              <div className="flex items-center gap-4 rounded-2xl border border-border-subtle bg-pure-white/90 p-3 shadow-card sm:max-w-md">
                <img
                  src={clinicalConsultImg}
                  alt="Physician speaking calmly with a patient in a bright clinical consultation room"
                  width={1344}
                  height={756}
                  className="h-16 w-24 shrink-0 rounded-xl object-cover"
                />
                <div className="text-xs leading-relaxed text-slate-muted">
                  <p className="font-semibold text-midnight-navy">
                    Built to support informed doctor visits
                  </p>
                  <p className="mt-0.5">
                    Educational prototype only — never replaces clinical diagnosis or
                    emergency care.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Right Custom Medical Intelligence Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.08, ease: CLINICAL_EASE }}
              className="lg:col-span-6"
            >
              <MedicalIntelligenceVisual />
            </motion.div>
          </div>
        </Container>
      </section>

      {/* Trust and Safety Strip */}
      <section className="border-b border-border-subtle bg-pure-white py-8">
        <Container>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_CAPABILITIES.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-soft-blue-grey text-royal-cobalt">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-display text-sm font-bold text-midnight-navy">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-muted">
                      {item.detail}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </Container>
      </section>

      {/* How MediCare Works */}
      <RevealSection className="py-16 sm:py-24">
        <Container>
          <div id="how-it-works" className="scroll-mt-24">
            <div className="max-w-2xl space-y-3">
              <Badge variant="cobalt">Guided Workflow</Badge>
              <h2 className="font-display text-3xl font-extrabold text-midnight-navy sm:text-4xl">
                How MediCare Works
              </h2>
              <p className="text-base text-slate-muted">
                Four transparent stages designed to keep safety screening independent and
                machine learning outputs clearly contextualized.
              </p>
            </div>

            <StaggerGrid className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {WORKFLOW_STEPS.map((step, index) => (
                <StaggerItem key={step.num}>
                  <Card
                    surface={index === 1 ? 'ice' : 'elevated'}
                    padding="lg"
                    interactive
                    className="relative flex h-full flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-display text-2xl font-extrabold text-royal-cobalt tabular-nums">
                          {step.num}
                        </span>
                        <span className="h-2 w-2 rounded-full bg-medical-teal" aria-hidden="true" />
                      </div>
                      <h3 className="mt-4 font-display text-lg font-bold text-midnight-navy">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-muted">
                        {step.body}
                      </p>
                    </div>
                  </Card>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </Container>
      </RevealSection>

      {/* Feature Showcase — Varied Editorial Compositions */}
      <RevealSection className="border-y border-border-subtle bg-soft-blue-grey/60 py-16 sm:py-24">
        <Container className="space-y-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl space-y-3">
              <Badge variant="teal">Core Capabilities</Badge>
              <h2 className="font-display text-3xl font-extrabold text-midnight-navy sm:text-4xl">
                Built for Clinical Clarity & Technical Honesty
              </h2>
            </div>
            <Link to="/analytics">
              <Button variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Inspect Model Metrics
              </Button>
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Editorial Highlight Card with Real Laboratory Asset */}
            <Card
              surface="elevated"
              padding="none"
              className="overflow-hidden lg:col-span-7"
            >
              <div className="grid h-full sm:grid-cols-12">
                <div className="relative sm:col-span-5">
                  <img
                    src={medicalLabImg}
                    alt="Modern clinical research and biomedical analysis laboratory"
                    width={1344}
                    height={756}
                    loading="lazy"
                    className="h-56 w-full object-cover sm:h-full"
                  />
                </div>
                <div className="flex flex-col justify-between p-6 sm:col-span-7 sm:p-7">
                  <div className="space-y-3">
                    <Badge variant="cobalt">Smart Symptom Analysis</Badge>
                    <h3 className="font-display text-xl font-bold text-midnight-navy">
                      Dataset-Aligned Feature Encoding & Ranked Predictions
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-muted">
                      Every selectable symptom maps directly to verified training vocabulary
                      columns. Uncalibrated classifier scores are ranked transparently with
                      matched symptom evidence and abstention safeguards.
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-2">
                    <Link to="/symptom-checker">
                      <Button variant="primary" size="sm">
                        Open Symptom Checker
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </Card>

            {/* Emergency Awareness Panel */}
            <Card surface="sand" padding="lg" className="flex flex-col justify-between lg:col-span-5">
              <div className="space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-urgent text-pure-white">
                  <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-xl font-bold text-midnight-navy">
                  Independent Emergency Awareness
                </h3>
                <p className="text-sm leading-relaxed text-deep-ink/85">
                  Critical red-flag screening runs independently before machine learning
                  inference, displaying immediate emergency contacts including India{' '}
                  <strong>112 / 108</strong> without waiting on prediction responses.
                </p>
              </div>
              <p className="mt-5 flex items-center gap-2 text-xs font-medium text-caution">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Never obscures or delays urgent warnings with motion</span>
              </p>
            </Card>

            {/* Disease Library Card */}
            <Card surface="elevated" padding="lg" interactive className="lg:col-span-4">
              <BookOpen className="h-6 w-6 text-royal-cobalt" aria-hidden="true" />
              <h3 className="mt-4 font-display text-lg font-bold text-midnight-navy">
                Disease Knowledge Library
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-muted">
                Browse A–Z condition briefs covering causes, risk factors, and warning signs
                referencing WHO and NHS educational guidance.
              </p>
              <Link
                to="/diseases"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-royal-cobalt hover:underline"
              >
                Explore Library <ArrowRight className="h-4 w-4" />
              </Link>
            </Card>

            {/* ML Performance Analytics */}
            <Card surface="mint" padding="lg" interactive className="lg:col-span-4">
              <BarChart3 className="h-6 w-6 text-medical-teal-dark" aria-hidden="true" />
              <h3 className="mt-4 font-display text-lg font-bold text-midnight-navy">
                ML Performance Analytics
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-deep-ink/85">
                Compare Decision Tree, Random Forest, and Bernoulli Naive Bayes on held-out
                test metrics, confusion matrices, and dataset limitations.
              </p>
              <Link
                to="/analytics"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-medical-teal-dark hover:underline"
              >
                View Benchmarks <ArrowRight className="h-4 w-4" />
              </Link>
            </Card>

            {/* Health Information & Terminology */}
            <Card surface="elevated" padding="lg" interactive className="lg:col-span-4">
              <Stethoscope className="h-6 w-6 text-medical-teal" aria-hidden="true" />
              <h3 className="mt-4 font-display text-lg font-bold text-midnight-navy">
                Health Insights & Education
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-muted">
                Learn preventive health fundamentals, clinical literacy, and clarify medical
                terms with our non-diagnostic educational helper.
              </p>
              <Link
                to="/insights"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-royal-cobalt hover:underline"
              >
                Read Health Insights <ArrowRight className="h-4 w-4" />
              </Link>
            </Card>
          </div>
        </Container>
      </RevealSection>

      {/* AI Technology Pipeline Architecture (Dark Surface) */}
      <RevealSection className="bg-dark-surface py-16 text-pure-white sm:py-24">
        <Container className="space-y-10">
          <div className="max-w-2xl space-y-3">
            <Badge variant="dark" icon={<Cpu className="h-3.5 w-3.5 text-medical-teal" />}>
              Machine Learning Pipeline
            </Badge>
            <h2 className="font-display text-3xl font-extrabold text-pure-white sm:text-4xl">
              From Symptom Selection to Transparent Classification
            </h2>
            <p className="text-base text-white/75">
              Trained models use identical preprocessing pipelines during offline evaluation
              and real-time FastAPI inference, preventing feature skew or data leakage.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-5">
            {PIPELINE_STAGES.map((stage, idx) => {
              const Icon = stage.icon
              return (
                <div
                  key={stage.label}
                  className="relative flex flex-col justify-between rounded-2xl border border-white/10 bg-midnight-navy/90 p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-medical-teal">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-xs text-white/45">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-pure-white">
                      {stage.label}
                    </h3>
                    <p className="mt-1 text-xs text-white/70">{stage.sub}</p>
                  </div>
                  {idx < PIPELINE_STAGES.length - 1 && (
                    <ArrowRight
                      className="mt-4 hidden h-4 w-4 text-medical-teal md:block"
                      aria-hidden="true"
                    />
                  )}
                </div>
              )
            })}
          </div>
        </Container>
      </RevealSection>

      {/* Final CTA Section */}
      <RevealSection className="bg-porcelain py-16 sm:py-24">
        <Container>
          <Card
            surface="ice"
            padding="lg"
            className="flex flex-col items-start justify-between gap-6 border-royal-cobalt/20 sm:flex-row sm:items-center sm:p-10"
          >
            <div className="max-w-xl space-y-2">
              <h2 className="font-display text-2xl font-extrabold text-midnight-navy sm:text-3xl">
                Take the First Step Towards Better Health Awareness.
              </h2>
              <p className="text-sm text-deep-ink/80 sm:text-base">
                No account required to explore symptoms. Optional accounts let you review
                saved educational summaries anytime.
              </p>
            </div>
            <Link to="/symptom-checker" className="shrink-0">
              <Button
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Check Your Symptoms
              </Button>
            </Link>
          </Card>
        </Container>
      </RevealSection>
    </PageTransition>
  )
}
