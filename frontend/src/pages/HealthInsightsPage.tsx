import { useEffect, useState, type FormEvent } from 'react'
import {
  BookOpen,
  ChevronDown,
  ExternalLink,
  HeartPulse,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageTransition } from '@/components/ui/MotionPrimitives'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatusBanner } from '@/components/ui/StatusBanner'
import { api, ApiError, type AssistantExplainResponse, type InsightItem } from '@/services/api'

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
      <div className="py-10 sm:py-14">
        <Container className="space-y-12">
          <div className="max-w-3xl space-y-3 border-b border-border-subtle pb-6">
            <Badge variant="teal" icon={<HeartPulse className="h-3.5 w-3.5" />}>
              Preventive Literacy & Education
            </Badge>
            <h1 className="font-display text-3xl font-extrabold text-midnight-navy sm:text-4xl">
              Health Insights & Educational Guide
            </h1>
            <p className="text-sm leading-relaxed text-slate-muted sm:text-base">
              Evidence-grounded public health fundamentals, symptom literacy articles,
              frequently asked questions, and a safeguarded terminology explainer.
            </p>
          </div>

          {/* Educational Terminology Helper */}
          <Card surface="ice" padding="lg" className="space-y-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-royal-cobalt" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-midnight-navy">
                    Educational Terminology & Navigation Assistant
                  </h2>
                </div>
                <p className="text-xs text-deep-ink/80">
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
                className="flex-1 rounded-xl border border-royal-cobalt/25 bg-pure-white px-4 py-2.5 text-sm text-deep-ink placeholder:text-slate-subtle focus:border-royal-cobalt focus:outline-none focus:ring-2 focus:ring-royal-cobalt/20"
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
                  className="rounded-full border border-royal-cobalt/20 bg-pure-white px-3 py-1 text-xs font-medium text-midnight-navy transition-colors hover:bg-soft-blue-grey cursor-pointer"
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

            {assistantReply && (
              <Card surface="elevated" padding="md" className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="teal">
                    {assistantReply.source_type === 'llm_assisted'
                      ? 'Generated Educational Summary'
                      : 'Verified Medical Glossary'}
                  </Badge>
                  {assistantReply.matched_topics.length > 0 && (
                    <span className="text-xs text-slate-muted">
                      Topics: {assistantReply.matched_topics.join(', ')}
                    </span>
                  )}
                </div>
                <p className="text-sm leading-relaxed text-deep-ink">
                  {assistantReply.answer}
                </p>
                <p className="flex items-center gap-1.5 border-t border-border-subtle pt-2.5 text-xs text-slate-muted">
                  <ShieldAlert className="h-3.5 w-3.5 text-caution shrink-0" aria-hidden="true" />
                  <span>{assistantReply.disclaimer}</span>
                </p>
              </Card>
            )}
          </Card>

          {/* Educational Modules */}
          <section className="space-y-5">
            <h2 className="font-display text-2xl font-bold text-midnight-navy">
              Preventive Health & Symptom Literacy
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
                  <Card key={mod.id} surface="elevated" padding="lg" className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="neutral">{mod.category}</Badge>
                      <BookOpen className="h-4 w-4 text-royal-cobalt" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-midnight-navy">
                      {mod.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-muted">{mod.summary}</p>
                    <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-deep-ink/85">
                      {mod.takeaways.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                    <a
                      href={mod.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-royal-cobalt hover:underline"
                    >
                      Source: {mod.source_name} <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* Frequently Asked Questions */}
          {faqs.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-midnight-navy">
                Frequently Asked Questions
              </h2>
              <div className="space-y-3">
                {faqs.map((faq, idx) => {
                  const open = openFaq === idx
                  return (
                    <Card key={faq.question} surface="elevated" padding="none">
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenFaq(open ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left cursor-pointer"
                      >
                        <span className="font-display text-base font-bold text-midnight-navy">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-slate-muted transition-transform ${
                            open ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {open && (
                        <div className="border-t border-border-subtle px-6 py-4 text-sm leading-relaxed text-slate-muted">
                          {faq.answer}
                        </div>
                      )}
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
