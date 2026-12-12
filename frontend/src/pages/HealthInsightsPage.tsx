import { useEffect, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BookOpen,
  ChevronDown,
  ExternalLink,
  HeartPulse,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import { CLINICAL_EASE } from '@/animations/motion'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageTransition } from '@/components/ui/MotionPrimitives'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatusBanner } from '@/components/ui/StatusBanner'
import { api, ApiError, type AssistantExplainResponse, type InsightItem } from '@/services/api'
import neuroImg from '@/assets/images/category-neuro.webp'

const SUGGESTED_QUESTIONS = [
  'What does uncalibrated model score mean?',
  'What is tachycardia or palpitations?',
  'When should a fever or cough be seen urgently?',
  'How do I prepare for a doctor appointment?',
]

export function HealthInsightsPage() {
  const [modules, setModules] = useState<InsightItem[]>([])
  const [faqs, setFaqs] = useState<Array<{ question: string; answer: string }>>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const [question, setQuestion] = useState('')
  const [asking, setAsking] = useState(false)
  const [assistantReply, setAssistantReply] = useState<AssistantExplainResponse | null>(null)
  const [assistantError, setAssistantError] = useState<string | null>(null)

  useEffect(() => {
    api
      .getInsights()
      .then((res) => {
        setModules(res.modules)
        setFaqs(res.faqs)
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Unable to load Health Insights.')
      })
      .finally(() => setLoading(false))
  }, [])

  const submitQuestion = async (queryText: string) => {
    const trimmed = queryText.trim()
    if (trimmed.length < 3) return
    setAsking(true)
    setAssistantError(null)
    try {
      const res = await api.explainTerm(trimmed)
      setAssistantReply(res)
    } catch (err) {
      setAssistantError(
        err instanceof ApiError
          ? err.message
          : 'Educational helper could not respond right now.',
      )
    } finally {
      setAsking(false)
    }
  }

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault()
    void submitQuestion(question)
  }

  return (
    <PageTransition>
      {/* Full-Bleed Neural Synaptic Header */}
      <div className="relative overflow-hidden border-b border-[rgba(148,163,184,0.14)] bg-[#060910] py-10 sm:py-14">
        <img
          src={neuroImg}
          alt=""
          aria-hidden="true"
          className="masked-fade-right pointer-events-none absolute inset-y-0 right-0 hidden h-full w-1/2 object-cover opacity-35 lg:block"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060910] via-[#060910]/88 to-transparent" />

        <Container className="relative z-10">
          <div className="max-w-3xl space-y-3">
            <Badge variant="teal" icon={<HeartPulse className="h-3.5 w-3.5" />}>
              Preventive Literacy &amp; Education
            </Badge>
            <h1 className="font-display text-3xl font-bold text-[#F4F7FC] sm:text-4xl lg:text-5xl">
              Health Insights &amp; Educational Guide
            </h1>
            <p className="text-sm leading-relaxed text-[#9BA9BD] sm:text-base">
              Evidence-grounded public health fundamentals, symptom literacy articles,
              frequently asked questions, and a safeguarded terminology explainer.
            </p>
          </div>
        </Container>
      </div>

      <div className="py-10 sm:py-12">
        <Container className="space-y-12">
          {/* Educational Terminology Studio */}
          <Card surface="ice" interactive padding="lg" className="space-y-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#7B9CFF]" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-[#F4F7FC]">
                    Educational Terminology &amp; Navigation Assistant
                  </h2>
                </div>
                <p className="text-xs text-[#E2E8F0]">
                  Clarifies medical terms and platform metrics using verified educational
                  references. Never diagnoses, prescribes, or replaces the ML classifier.
                </p>
              </div>
              <Badge variant="cobalt">Non-Diagnostic Helper</Badge>
            </div>

            <form onSubmit={handleFormSubmit} className="flex flex-col gap-3 sm:flex-row">
              <label htmlFor="assistant-query" className="sr-only">
                Ask about a medical term or MediCare feature
              </label>
              <input
                id="assistant-query"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask what a symptom term means or how to navigate MediCare..."
                className="flex-1 rounded-xl border border-[rgba(148,163,184,0.25)] bg-[#090D14]/90 px-4 py-2.5 text-sm text-[#F4F7FC] placeholder:text-[#64748B] focus:border-[#7B9CFF] focus:outline-none focus:ring-2 focus:ring-[#7B9CFF]/25"
              />
              <Button
                type="submit"
                variant="primary"
                isLoading={asking}
                rightIcon={<Send className="h-4 w-4" />}
              >
                Explain
              </Button>
            </form>

            <div className="flex flex-wrap gap-2">
              {SUGGESTED_QUESTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setQuestion(item)
                    void submitQuestion(item)
                  }}
                  className="rounded-full border border-[rgba(148,163,184,0.2)] bg-[#101722]/90 px-3 py-1.5 text-xs font-medium text-[#E2E8F0] transition-colors hover:border-[#7B9CFF]/55 hover:bg-[#7B9CFF]/15 cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>

            {assistantError && (
              <StatusBanner
                tone="caution"
                title="Assistant Unavailable"
                description={assistantError}
              />
            )}

            <AnimatePresence>
              {assistantReply && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: CLINICAL_EASE }}
                >
                  <Card surface="elevated" padding="md" className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="teal">
                        {assistantReply.source_type === 'llm_assisted'
                          ? 'Generated Educational Summary'
                          : 'Verified Medical Glossary'}
                      </Badge>
                      {assistantReply.matched_topics.length > 0 && (
                        <span className="text-xs text-[#9BA9BD]">
                          Topics: {assistantReply.matched_topics.join(', ')}
                        </span>
                      )}
                    </div>
                    <p className="text-sm leading-relaxed text-[#E2E8F0]">
                      {assistantReply.answer}
                    </p>
                    <p className="flex items-center gap-1.5 border-t border-[rgba(148,163,184,0.14)] pt-2.5 text-xs text-[#9BA9BD]">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
                      <span>{assistantReply.disclaimer}</span>
                    </p>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>

          {/* Educational Modules */}
          <section className="space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#F4F7FC]">
              Preventive Health &amp; Symptom Literacy
            </h2>
            {loading ? (
              <div className="grid gap-5 md:grid-cols-2">
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-48 w-full" />
              </div>
            ) : error ? (
              <StatusBanner tone="caution" title="Insights Unavailable" description={error} />
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {modules.map((mod) => (
                  <Card key={mod.id} surface="glass" padding="lg" interactive className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="neutral">{mod.category}</Badge>
                      <BookOpen className="h-4 w-4 text-[#7B9CFF]" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#F4F7FC]">
                      {mod.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#9BA9BD]">{mod.summary}</p>
                    <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#E2E8F0]">
                      {mod.takeaways.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                    <a
                      href={mod.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#36D6C0] hover:underline"
                    >
                      Source: {mod.source_name} <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* Animated Frequently Asked Questions */}
          {faqs.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#F4F7FC]">
                Frequently Asked Questions
              </h2>
              <div className="space-y-3">
                {faqs.map((faq, idx) => {
                  const open = openFaq === idx
                  return (
                    <Card key={faq.question} surface="glass" padding="none" className="overflow-hidden">
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenFaq(open ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left cursor-pointer"
                      >
                        <span className="font-display text-base font-bold text-[#F4F7FC]">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#9BA9BD] transition-transform duration-200 ${
                            open ? 'rotate-180 text-[#36D6C0]' : ''
                          }`}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.22, ease: CLINICAL_EASE }}
                            className="overflow-hidden border-t border-[rgba(148,163,184,0.14)]"
                          >
                            <div className="px-6 py-4 text-sm leading-relaxed text-[#9BA9BD]">
                              {faq.answer}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </Card>
                  )
                })}
              </div>
            </section>
          )}
        </Container>
      </div>
    </PageTransition>
  )
}
