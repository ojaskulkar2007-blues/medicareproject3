import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, BookOpen, RotateCcw, Search } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageTransition } from '@/components/ui/MotionPrimitives'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatusBanner } from '@/components/ui/StatusBanner'
import { api, ApiError } from '@/services/api'
import type { DiseaseSummary } from '@/types'
import { cn } from '@/utils/cn'

const ALPHABET = ['All', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')]

export function DiseaseLibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') ?? ''

  const [diseases, setDiseases] = useState<DiseaseSummary[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedLetter, setSelectedLetter] = useState('All')

  const loadDiseases = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.getDiseases()
      setDiseases(res.items)
      setCategories(res.categories)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to load the Disease Knowledge Library.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    api
      .getDiseases()
      .then((res) => {
        if (!active) return
        setDiseases(res.items)
        setCategories(res.categories)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof ApiError
            ? err.message
            : 'Unable to load the Disease Knowledge Library.',
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return diseases.filter((d) => {
      const catOk = selectedCategory === 'All' || d.category === selectedCategory
      const letterOk =
        selectedLetter === 'All' || d.name.toUpperCase().startsWith(selectedLetter)
      const qOk =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.overview.toLowerCase().includes(q) ||
        d.common_symptoms.some((s) => s.toLowerCase().includes(q))
      return catOk && letterOk && qOk
    })
  }, [diseases, searchQuery, selectedCategory, selectedLetter])

  return (
    <PageTransition>
      <div className="py-10 sm:py-14">
        <Container className="space-y-8">
          <div className="max-w-3xl space-y-3 border-b border-border-subtle pb-6">
            <Badge variant="teal" icon={<BookOpen className="h-3.5 w-3.5" />}>
              Curated Educational Reference
            </Badge>
            <h1 className="font-display text-3xl font-extrabold text-midnight-navy sm:text-4xl">
              Disease Knowledge Library
            </h1>
            <p className="text-sm leading-relaxed text-slate-muted sm:text-base">
              Verified educational summaries covering common symptoms, general causes, risk
              factors, and warning signs—referencing established public health organizations
              including WHO and NHS.
            </p>
          </div>

          {/* Search & Filters */}
          <Card surface="elevated" padding="md" className="space-y-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <label htmlFor="disease-search" className="sr-only">
                  Search conditions or symptoms
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-subtle"
                  aria-hidden="true"
                />
                <input
                  id="disease-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    const val = e.target.value
                    setSearchQuery(val)
                    if (val) {
                      setSearchParams({ q: val })
                    } else {
                      setSearchParams({})
                    }
                  }}
                  placeholder="Search conditions, symptoms, or clinical category..."
                  className="w-full rounded-xl border border-border-strong bg-porcelain/70 py-2.5 pr-4 pl-10 text-sm text-deep-ink placeholder:text-slate-subtle focus:border-royal-cobalt focus:bg-pure-white focus:outline-none focus:ring-2 focus:ring-royal-cobalt/20"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {['All', ...categories].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={cn(
                      'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                      selectedCategory === cat
                        ? 'border-midnight-navy bg-midnight-navy text-pure-white'
                        : 'border-border-subtle bg-soft-blue-grey/70 text-deep-ink hover:bg-soft-blue-grey',
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* A-Z Browsing Bar */}
            <div className="flex flex-wrap items-center gap-1 border-t border-border-subtle pt-3">
              <span className="mr-2 text-xs font-semibold text-slate-muted">A–Z:</span>
              {ALPHABET.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => setSelectedLetter(letter)}
                  className={cn(
                    'rounded-lg px-2 py-1 text-xs font-semibold transition-colors cursor-pointer',
                    selectedLetter === letter
                      ? 'bg-royal-cobalt text-pure-white'
                      : 'text-slate-muted hover:bg-soft-blue-grey hover:text-midnight-navy',
                  )}
                >
                  {letter}
                </button>
              ))}
            </div>
          </Card>

          {/* Content Grid */}
          {loading ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <Skeleton key={idx} className="h-52 w-full" />
              ))}
            </div>
          ) : error ? (
            <StatusBanner
              tone="caution"
              title="Disease Library Unavailable"
              description={
                <div className="space-y-2">
                  <p>{error}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void loadDiseases()}
                    leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                  >
                    Retry
                  </Button>
                </div>
              }
            />
          ) : filtered.length === 0 ? (
            <Card surface="subtle" padding="lg" className="text-center">
              <p className="font-display text-base font-bold text-midnight-navy">
                No conditions match your current filter
              </p>
              <p className="mt-1 text-sm text-slate-muted">
                Clear the search input or alphabetical filter to view all curated entries.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setSearchQuery('')
                  setSelectedCategory('All')
                  setSelectedLetter('All')
                  setSearchParams({})
                }}
              >
                Reset Filters
              </Button>
            </Card>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((disease) => (
                <Card
                  key={disease.slug}
                  surface="elevated"
                  padding="lg"
                  interactive
                  className="flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="cobalt">{disease.category}</Badge>
                      <span className="text-[11px] text-slate-subtle">
                        Reviewed {disease.last_reviewed_at}
                      </span>
                    </div>
                    <h2 className="mt-3 font-display text-xl font-bold text-midnight-navy">
                      {disease.name}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-muted">
                      {disease.overview}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {disease.common_symptoms.slice(0, 3).map((sym) => (
                        <span
                          key={sym}
                          className="rounded-lg bg-soft-blue-grey px-2.5 py-1 text-[11px] font-medium text-deep-ink"
                        >
                          {sym}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-border-subtle pt-4">
                    <Link
                      to={`/diseases/${disease.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-cobalt hover:underline"
                    >
                      Read Condition Guide <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Container>
      </div>
    </PageTransition>
  )
}
