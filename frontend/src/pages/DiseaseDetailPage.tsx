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
      <div className="py-10 sm:py-14">
        <Container narrow className="space-y-8">
          <Link
            to="/diseases"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9BA9BD] transition-colors hover:text-[#F4F7FC]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Disease Library
          </Link>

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
            <div className="space-y-6">
              <div className="clinical-glass space-y-3 rounded-3xl p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant="cobalt">{disease.category}</Badge>
                  <span className="inline-flex items-center gap-1 text-xs text-[#9BA9BD]">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    Content reviewed: {disease.last_reviewed_at}
                  </span>
                </div>
                <h1 className="font-display text-3xl font-bold text-[#F4F7FC] sm:text-4xl">
                  {disease.name}
                </h1>
              </div>

              {/* 1. Overview */}
              <Card surface="glass" padding="lg" className="space-y-2.5">
                <h2 className="font-display text-lg font-bold text-[#F4F7FC]">
                  1. Overview
                </h2>
                <p className="text-sm leading-relaxed text-[#E2E8F0] sm:text-base">
                  {disease.overview}
                </p>
              </Card>

              {/* 2. Common Symptoms & 3. General Causes */}
              <div className="grid gap-6 md:grid-cols-2">
                <Card surface="elevated" padding="lg" className="space-y-3">
                  <h2 className="font-display text-lg font-bold text-[#7B9CFF]">
                    2. Common Symptoms
                  </h2>
                  <ul className="list-disc space-y-1.5 pl-4 text-sm text-[#E2E8F0]">
                    {disease.common_symptoms.map((sym) => (
                      <li key={sym}>{sym}</li>
                    ))}
                  </ul>
                </Card>

                <Card surface="elevated" padding="lg" className="space-y-3">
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
              <Card surface="subtle" padding="lg" className="space-y-3">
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
              <Card surface="sand" padding="lg" className="space-y-2.5">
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
              <Card surface="glass" padding="lg" className="space-y-3">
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
          )}
        </Container>
      </div>
    </PageTransition>
  )
}
