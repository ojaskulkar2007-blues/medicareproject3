import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageTransition } from '@/components/ui/MotionPrimitives'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatusBanner } from '@/components/ui/StatusBanner'
import { api, ApiError } from '@/services/api'
import type { DiseaseDetail } from '@/types'
import cardioImg from '@/assets/images/category-cardio-resp.webp'

const SECTIONS_NAV = [
  { id: 'overview', label: '1. Overview' },
  { id: 'symptoms', label: '2. Common Symptoms' },
  { id: 'causes', label: '3. General Causes' },
  { id: 'risk-factors', label: '4. Risk Factors' },
  { id: 'seek-care', label: '5. When to Seek Medical Care' },
  { id: 'references', label: '6. Trusted References' },
]

export function DiseaseDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const [fetchedSlug, setFetchedSlug] = useState<string | null>(null)
  const [disease, setDisease] = useState<DiseaseDetail | null>(null)
  const [error, setError] = useState<string | null>(null)

  const loading = Boolean(slug) && fetchedSlug !== slug

  useEffect(() => {
    if (!slug) return
    let active = true
    api
      .getDiseaseBySlug(slug)
      .then((res) => {
        if (active) {
          setDisease(res)
          setError(null)
          setFetchedSlug(slug)
        }
      })
      .catch((err) => {
        if (active) {
          setDisease(null)
          setError(
            err instanceof ApiError ? err.message : 'Unable to load condition details.',
          )
          setFetchedSlug(slug)
        }
      })
    return () => {
      active = false
    }
  }, [slug])

  return (
    <PageTransition>
      <div className="relative overflow-hidden border-b border-[rgba(148,163,184,0.14)] bg-[#060910] py-8 sm:py-12">
        <img
          src={cardioImg}
          alt=""
          aria-hidden="true"
          className="masked-fade-right pointer-events-none absolute inset-y-0 right-0 hidden h-full w-2/5 object-cover opacity-28 lg:block"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060910] via-[#060910]/90 to-transparent" />

        <Container className="relative z-10 space-y-4">
          <Link
            to="/diseases"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9BA9BD] transition-colors hover:text-[#F4F7FC]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Disease Library
          </Link>

          {disease && !loading && !error && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant="cobalt">{disease.category}</Badge>
                <span className="inline-flex items-center gap-1 text-xs text-[#9BA9BD]">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Content reviewed: {disease.last_reviewed_at}
                </span>
              </div>
              <h1 className="font-display text-3xl font-bold text-[#F4F7FC] sm:text-4xl lg:text-5xl">
                {disease.name}
              </h1>
            </div>
          )}
        </Container>
      </div>

      <div className="py-10 sm:py-12">
        <Container className="space-y-8">
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-12 w-2/3" />
              <Skeleton className="h-36 w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
          ) : error || !disease ? (
            <StatusBanner
              tone="caution"
              title="Condition Entry Not Found"
              description={error ?? 'This condition could not be retrieved.'}
            />
          ) : (
            <div className="grid gap-8 lg:grid-cols-12">
              {/* Sticky Clinical Chapter Navigation */}
              <aside className="hidden lg:col-span-3 lg:block">
                <Card surface="glass" padding="md" className="sticky top-24 space-y-3">
                  <p
                    className="text-[11px] font-semibold tracking-[0.18em] text-[#36D6C0] uppercase"
                    style={{ fontFamily: 'var(--font-mono-tech)' }}
                  >
                    Atlas Chapters
                  </p>
                  <nav aria-label="Condition chapters" className="space-y-1">
                    {SECTIONS_NAV.map((sec) => (
                      <a
                        key={sec.id}
                        href={`#${sec.id}`}
                        className="block rounded-xl px-3 py-2 text-xs font-medium text-[#9BA9BD] transition-colors hover:bg-[#090D14] hover:text-[#F4F7FC]"
                      >
                        {sec.label}
                      </a>
                    ))}
                  </nav>
                </Card>
              </aside>

              <div className="space-y-6 lg:col-span-9">
                {/* 1. Overview */}
                <Card id="overview" surface="glass" padding="lg" className="scroll-mt-24 space-y-2.5">
                  <h2 className="font-display text-lg font-bold text-[#F4F7FC]">
                    1. Overview
                  </h2>
                  <p className="text-sm leading-relaxed text-[#E2E8F0] sm:text-base">
                    {disease.overview}
                  </p>
                </Card>

                {/* 2. Common Symptoms & 3. General Causes */}
                <div className="grid gap-6 md:grid-cols-2">
                  <Card id="symptoms" surface="elevated" padding="lg" className="scroll-mt-24 space-y-3">
                    <h2 className="font-display text-lg font-bold text-[#7B9CFF]">
                      2. Common Symptoms
                    </h2>
                    <ul className="list-disc space-y-1.5 pl-4 text-sm text-[#E2E8F0]">
                      {disease.common_symptoms.map((sym) => (
                        <li key={sym}>{sym}</li>
                      ))}
                    </ul>
                  </Card>

                  <Card id="causes" surface="elevated" padding="lg" className="scroll-mt-24 space-y-3">
                    <h2 className="font-display text-lg font-bold text-[#36D6C0]">
                      3. General Causes
                    </h2>
                    <ul className="list-disc space-y-1.5 pl-4 text-sm text-[#E2E8F0]">
                      {disease.causes.map((cause) => (
                        <li key={cause}>{cause}</li>
                      ))}
                    </ul>
                  </Card>
                </div>

                {/* 4. Risk Factors */}
                <Card id="risk-factors" surface="subtle" padding="lg" className="scroll-mt-24 space-y-3">
                  <h2 className="font-display text-lg font-bold text-[#F4F7FC]">
                    4. Risk Factors
                  </h2>
                  <ul className="grid gap-2.5 sm:grid-cols-2">
                    {disease.risk_factors.map((rf) => (
                      <li
                        key={rf}
                        className="flex items-start gap-2.5 rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#101722] p-3 text-sm text-[#E2E8F0]"
                      >
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                          aria-hidden="true"
                        />
                        <span>{rf}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                {/* 5. When to Seek Medical Care */}
                <Card id="seek-care" surface="sand" padding="lg" className="scroll-mt-24 space-y-2.5">
                  <div className="flex items-center gap-2 text-red-400">
                    <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                    <h2 className="font-display text-lg font-bold text-[#F4F7FC]">
                      5. When to Seek Medical Care
                    </h2>
                  </div>
                  <p className="text-sm leading-relaxed text-[#E2E8F0]">
                    {disease.when_to_seek_care}
                  </p>
                </Card>

                {/* 6. Trusted Medical References */}
                <Card id="references" surface="glass" padding="lg" className="scroll-mt-24 space-y-3">
                  <h2 className="font-display text-lg font-bold text-[#F4F7FC]">
                    6. Trusted Medical References
                  </h2>
                  <div className="space-y-2.5">
                    {disease.references.map((ref) => (
                      <a
                        key={ref.url}
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#090D14]/80 p-3.5 transition-colors hover:border-[#7B9CFF]/45 hover:bg-[#101722]"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#F4F7FC]">
                            {ref.title}
                          </p>
                          <p className="text-xs text-[#9BA9BD]">{ref.organization}</p>
                        </div>
                        <ExternalLink className="h-4 w-4 shrink-0 text-[#36D6C0]" />
                      </a>
                    ))}
                  </div>
                </Card>

                <div className="flex flex-wrap justify-between gap-3 pt-2">
                  <Link to="/symptom-checker">
                    <Button variant="primary">Analyze Symptoms</Button>
                  </Link>
                  <Link to="/diseases">
                    <Button variant="outline">Browse All Conditions</Button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </Container>
      </div>
    </PageTransition>
  )
}
