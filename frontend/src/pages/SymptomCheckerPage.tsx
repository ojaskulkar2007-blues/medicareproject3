import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowRight,
  Check,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { chipSpringVariants } from '@/animations/motion'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { SelectField, TextareaField } from '@/components/ui/FormControls'
import { PageTransition } from '@/components/ui/MotionPrimitives'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatusBanner } from '@/components/ui/StatusBanner'
import { useAnalysis } from '@/hooks/useAnalysis'
import { useAuth } from '@/hooks/useAuth'
import { api, ApiError } from '@/services/api'
import type { EmergencyRegionCode, SymptomCategory, SymptomItem } from '@/types'
import { cn } from '@/utils/cn'
import { EMERGENCY_NUMBERS, evaluateLocalRedFlags } from '@/utils/redFlagScreening'

const CATEGORIES: Array<'All' | SymptomCategory> = [
  'All',
  'General',
  'Respiratory',
  'Digestive',
  'Neurological',
  'Skin',
  'Musculoskeletal',
  'Cardiovascular',
]

const MIN_SYMPTOMS_REQUIRED = 2

export function SymptomCheckerPage() {
  const navigate = useNavigate()
  const { emergencyRegion, setEmergencyRegion } = useAuth()
  const { lastSelectedSymptoms, lastContext, saveResult } = useAnalysis()

  const [catalog, setCatalog] = useState<SymptomItem[]>([])
  const [loadingCatalog, setLoadingCatalog] = useState(true)
  const [catalogError, setCatalogError] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<'All' | SymptomCategory>('All')
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(lastSelectedSymptoms)

  const [duration, setDuration] = useState(lastContext.duration ?? '1-3 days')
  const [severity, setSeverity] = useState<'mild' | 'moderate' | 'severe'>(
    lastContext.severity ?? 'moderate',
  )
  const [frequency, setFrequency] = useState(lastContext.frequency ?? 'Intermittent')
  const [description, setDescription] = useState(lastContext.description ?? '')

  const [validationMessage, setValidationMessage] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisStage, setAnalysisStage] = useState<string>('')
  const [submitError, setSubmitError] = useState<string | null>(null)

  const loadSymptoms = async () => {
    setLoadingCatalog(true)
    setCatalogError(null)
    try {
      const response = await api.getSymptoms()
      setCatalog(response.items)
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to reach the MediCare symptom catalog service.'
      setCatalogError(message)
    } finally {
      setLoadingCatalog(false)
    }
  }

  useEffect(() => {
    let active = true
    api
      .getSymptoms()
      .then((response) => {
        if (active) setCatalog(response.items)
      })
      .catch((err) => {
        if (!active) return
        const message =
          err instanceof ApiError
            ? err.message
            : 'Unable to reach the MediCare symptom catalog service.'
        setCatalogError(message)
      })
      .finally(() => {
        if (active) setLoadingCatalog(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Independent real-time emergency red-flag check (never waits for ML model)
  const redFlagNotice = useMemo(
    () =>
      evaluateLocalRedFlags(
        selectedSymptoms,
        description,
        severity,
        emergencyRegion,
      ),
    [selectedSymptoms, description, severity, emergencyRegion],
  )

  const filteredSymptoms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return catalog.filter((item) => {
      const categoryOk = activeCategory === 'All' || item.category === activeCategory
      if (!categoryOk) return false
      if (!q) return true
      return (
        item.display_name.toLowerCase().includes(q) ||
        item.dataset_column.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      )
    })
  }, [catalog, activeCategory, searchQuery])

  const searchSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []
    return catalog
      .filter(
        (item) =>
          (item.display_name.toLowerCase().includes(q) ||
            item.dataset_column.toLowerCase().includes(q)) &&
          !selectedSymptoms.includes(item.dataset_column),
      )
      .slice(0, 6)
  }, [catalog, searchQuery, selectedSymptoms])

  const symptomDisplayMap = useMemo(() => {
    const map = new Map<string, SymptomItem>()
    for (const item of catalog) {
      map.set(item.dataset_column, item)
    }
    return map
  }, [catalog])

  const toggleSymptom = (datasetColumn: string) => {
    setValidationMessage(null)
    setSubmitError(null)
    setSelectedSymptoms((prev) => {
      if (prev.includes(datasetColumn)) {
        return prev.filter((item) => item !== datasetColumn)
      }
      if (prev.length >= 25) {
        setValidationMessage('You can select up to 25 symptoms per analysis session.')
        return prev
      }
      return [...prev, datasetColumn]
    })
  }

  const addSymptomUnique = (datasetColumn: string) => {
    setValidationMessage(null)
    setSubmitError(null)
    if (selectedSymptoms.includes(datasetColumn)) {
      setValidationMessage('That symptom is already in your selection.')
      return
    }
    setSelectedSymptoms((prev) => [...prev, datasetColumn])
    setSearchQuery('')
  }

  const clearSelection = () => {
    setSelectedSymptoms([])
    setValidationMessage(null)
    setSubmitError(null)
  }

  const completenessScore = Math.min(
    100,
    Math.round((selectedSymptoms.length / 4) * 70 + (duration ? 15 : 0) + (severity ? 15 : 0)),
  )

  const handleAnalyze = async () => {
    setValidationMessage(null)
    setSubmitError(null)

    if (selectedSymptoms.length < MIN_SYMPTOMS_REQUIRED) {
      setValidationMessage(
        `Please select at least ${MIN_SYMPTOMS_REQUIRED} symptoms so the model has enough feature context for comparison.`,
      )
      return
    }

    setIsAnalyzing(true)
    setAnalysisStage('Validating selected symptoms and checking safety red flags...')

    try {
      const contextPayload = {
        duration,
        severity,
        frequency,
        description: description.trim() || undefined,
        emergency_region: emergencyRegion,
      }

      setAnalysisStage('Encoding binary symptom vector & querying active ML model...')
      const result = await api.predict(selectedSymptoms, contextPayload)
      setAnalysisStage('Preparing ranked educational results...')
      saveResult(result, selectedSymptoms, contextPayload)
      navigate(`/results/${result.session_uuid}`)
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Prediction service is unavailable. Please ensure the FastAPI backend is running.'
      setSubmitError(message)
    } finally {
      setIsAnalyzing(false)
      setAnalysisStage('')
    }
  }

  return (
    <PageTransition>
      <div className="py-10 sm:py-14">
        <Container className="space-y-8">
          {/* Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-2.5">
              <Badge variant="cobalt" icon={<Sparkles className="h-3.5 w-3.5" />}>
                No Account Required
              </Badge>
              <h1 className="font-display text-3xl font-extrabold text-midnight-navy sm:text-4xl">
                Symptom Analysis Workbench
              </h1>
              <p className="text-sm leading-relaxed text-slate-muted sm:text-base">
                Select validated symptoms from the dataset vocabulary below. Emergency
                warning signs are screened independently before machine learning inference.
              </p>
            </div>
            <div className="w-full sm:w-64">
              <SelectField
                id="emergency-region-select"
                label="Emergency Region"
                value={emergencyRegion}
                onChange={(e) => setEmergencyRegion(e.target.value as EmergencyRegionCode)}
              >
                {Object.entries(EMERGENCY_NUMBERS).map(([code, info]) => (
                  <option key={code} value={code}>
                    {info.label} ({info.number})
                  </option>
                ))}
              </SelectField>
            </div>
          </div>

          {/* Independent Instant Emergency Red-Flag Alert */}
          {redFlagNotice.triggered && (
            <StatusBanner
              tone="urgent"
              live
              title={redFlagNotice.headline}
              description={
                <div className="space-y-1.5">
                  <p>{redFlagNotice.guidance}</p>
                  <p className="text-xs font-semibold">
                    Flagged indicators: {redFlagNotice.matched_red_flags.join(' • ')}
                  </p>
                  <p className="text-xs opacity-80">{redFlagNotice.disclaimer}</p>
                </div>
              }
            />
          )}

          {/* Main 2-Column Desktop Layout */}
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left Column: Search, Categories, Symptoms, Context Details */}
            <div className="space-y-6 lg:col-span-7">
              <Card surface="elevated" padding="lg" className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-midnight-navy">
                    1. Search & Select Symptoms
                  </h2>
                  <span className="text-xs font-medium text-slate-muted tabular-nums">
                    {catalog.length > 0 ? `${catalog.length} validated features` : 'Loading vocabulary'}
                  </span>
                </div>

                {/* Search Input + Suggestions Dropdown */}
                <div className="relative">
                  <label htmlFor="symptom-search-input" className="sr-only">
                    Search symptoms
                  </label>
                  <div className="relative flex items-center">
                    <Search
                      className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-subtle"
                      aria-hidden="true"
                    />
                    <input
                      id="symptom-search-input"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search symptoms (e.g., headache, fever, skin rash, cough)..."
                      className="w-full rounded-xl border border-border-strong bg-porcelain/60 py-3 pr-4 pl-10 text-sm text-deep-ink placeholder:text-slate-subtle focus:border-royal-cobalt focus:bg-pure-white focus:outline-none focus:ring-2 focus:ring-royal-cobalt/20"
                    />
                  </div>

                  {searchSuggestions.length > 0 && (
                    <div
                      role="listbox"
                      aria-label="Symptom suggestions"
                      className="mt-2 rounded-xl border border-border-subtle bg-pure-white p-1.5 shadow-elevated"
                    >
                      {searchSuggestions.map((item) => (
                        <button
                          key={item.dataset_column}
                          type="button"
                          role="option"
                          aria-selected={false}
                          onClick={() => addSymptomUnique(item.dataset_column)}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-ice-blue cursor-pointer"
                        >
                          <span className="font-medium text-midnight-navy">
                            {item.display_name}
                          </span>
                          <span className="flex items-center gap-2 text-xs text-slate-muted">
                            <span>{item.category}</span>
                            <Plus className="h-3.5 w-3.5 text-royal-cobalt" />
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Category Filters */}
                <div
                  role="tablist"
                  aria-label="Filter symptoms by clinical system"
                  className="flex flex-wrap gap-2"
                >
                  {CATEGORIES.map((category) => {
                    const active = activeCategory === category
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveCategory(category)}
                        className={cn(
                          'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer',
                          active
                            ? 'border-midnight-navy bg-midnight-navy text-pure-white shadow-xs'
                            : 'border-border-subtle bg-soft-blue-grey/70 text-deep-ink hover:bg-soft-blue-grey',
                        )}
                      >
                        {category}
                      </button>
                    )
                  })}
                </div>

                {/* Symptom Grid / States */}
                {loadingCatalog ? (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {Array.from({ length: 8 }).map((_, idx) => (
                      <Skeleton key={idx} className="h-12 w-full" />
                    ))}
                  </div>
                ) : catalogError ? (
                  <StatusBanner
                    tone="caution"
                    title="Symptom Catalog Unavailable"
                    description={
                      <div className="space-y-2">
                        <p>{catalogError}</p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void loadSymptoms()}
                          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                        >
                          Retry Connection
                        </Button>
                      </div>
                    }
                  />
                ) : filteredSymptoms.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border-strong bg-soft-blue-grey/50 p-6 text-center">
                    <AlertCircle className="mx-auto h-7 w-7 text-slate-muted" aria-hidden="true" />
                    <p className="mt-2 font-display text-sm font-bold text-midnight-navy">
                      No matching validated symptom found
                    </p>
                    <p className="mt-1 text-xs text-slate-muted">
                      Only symptoms present in the trained dataset vocabulary can be processed by
                      the model. Try clearing your filter or searching a broader term.
                    </p>
                    {searchQuery && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-3"
                        onClick={() => {
                          setSearchQuery('')
                          setActiveCategory('All')
                        }}
                      >
                        Reset search & category
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="grid max-h-[420px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                    {filteredSymptoms.slice(0, 80).map((item) => {
                      const selected = selectedSymptoms.includes(item.dataset_column)
                      return (
                        <button
                          key={item.dataset_column}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleSymptom(item.dataset_column)}
                          className={cn(
                            'flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all cursor-pointer',
                            selected
                              ? 'border-royal-cobalt bg-ice-blue text-midnight-navy font-medium ring-1 ring-royal-cobalt/30'
                              : 'border-border-subtle bg-pure-white text-deep-ink hover:border-border-strong hover:bg-soft-blue-grey/50',
                          )}
                        >
                          <div className="min-w-0">
                            <span className="block truncate">{item.display_name}</span>
                            <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-muted">
                              <span>{item.category}</span>
                              {item.is_red_flag && (
                                <span className="inline-flex items-center gap-0.5 font-semibold text-urgent">
                                  <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                                  Red-flag
                                </span>
                              )}
                            </span>
                          </div>
                          <span
                            className={cn(
                              'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border',
                              selected
                                ? 'border-royal-cobalt bg-royal-cobalt text-pure-white'
                                : 'border-border-strong bg-porcelain text-transparent',
                            )}
                            aria-hidden="true"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        </button>
                      )
                    })}
                    {filteredSymptoms.length > 80 && (
                      <p className="col-span-full pt-2 text-center text-xs text-slate-muted">
                        Showing first 80 matching symptoms — refine your search query to narrow
                        further.
                      </p>
                    )}
                  </div>
                )}
              </Card>

              {/* Symptom Context Details */}
              <Card surface="elevated" padding="lg" className="space-y-5">
                <div className="space-y-1">
                  <h2 className="font-display text-lg font-bold text-midnight-navy">
                    2. Context & Symptom Details
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-muted">
                    <strong>Model Input Transparency:</strong> Only validated symptoms above
                    feed the machine learning feature vector. Duration, severity, frequency, and
                    notes are used for independent safety messaging and your personal summary
                    export—not as model inputs, and we intentionally do not collect age, sex, or
                    personal medical histories here.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <SelectField
                    id="symptom-duration"
                    label="Duration"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                  >
                    <option value="< 24 hours">&lt; 24 hours</option>
                    <option value="1-3 days">1–3 days</option>
                    <option value="4-7 days">4–7 days</option>
                    <option value="> 1 week">&gt; 1 week</option>
                  </SelectField>

                  <SelectField
                    id="symptom-severity"
                    label="Severity"
                    value={severity}
                    onChange={(e) =>
                      setSeverity(e.target.value as 'mild' | 'moderate' | 'severe')
                    }
                  >
                    <option value="mild">Mild</option>
                    <option value="moderate">Moderate</option>
                    <option value="severe">Severe</option>
                  </SelectField>

                  <SelectField
                    id="symptom-frequency"
                    label="Frequency"
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                  >
                    <option value="Intermittent">Intermittent</option>
                    <option value="Persistent">Persistent</option>
                    <option value="Worsening">Worsening</option>
                  </SelectField>
                </div>

                <TextareaField
                  id="symptom-description"
                  label="Optional Context Notes (Not sent to ML classifier)"
                  rows={2}
                  maxLength={350}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional personal note for your summary (avoid sharing names or personal identifiers)..."
                  hint="Screened locally for urgent warning phrases only."
                />
              </Card>
            </div>

            {/* Right Column: Selected Summary, Completeness, Safety & CTA */}
            <div className="lg:col-span-5">
              <div className="sticky top-28 space-y-5">
                <Card surface="elevated" padding="lg" className="space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg font-bold text-midnight-navy">
                        Selected Symptoms
                      </h2>
                      <p className="text-xs text-slate-muted">
                        Minimum {MIN_SYMPTOMS_REQUIRED} symptoms required for analysis
                      </p>
                    </div>
                    {selectedSymptoms.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearSelection}
                        leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                      >
                        Clear
                      </Button>
                    )}
                  </div>

                  {/* Completeness Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-slate-muted">Input Completeness</span>
                      <span className="text-midnight-navy tabular-nums">
                        {completenessScore}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-soft-blue-grey">
                      <div
                        className="h-full rounded-full bg-medical-teal transition-all duration-300"
                        style={{ width: `${completenessScore}%` }}
                      />
                    </div>
                  </div>

                  {/* Animated Selected Chips */}
                  {selectedSymptoms.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border-strong bg-porcelain p-5 text-center text-xs text-slate-muted">
                      Select symptoms from the catalog on the left to build your symptom vector.
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <AnimatePresence initial={false}>
                        {selectedSymptoms.map((col) => {
                          const meta = symptomDisplayMap.get(col)
                          return (
                            <motion.span
                              key={col}
                              variants={chipSpringVariants}
                              initial="initial"
                              animate="animate"
                              exit="exit"
                              layout
                              className="inline-flex items-center gap-1.5 rounded-full border border-royal-cobalt/25 bg-ice-blue px-3 py-1.5 text-xs font-medium text-midnight-navy"
                            >
                              <span>{meta?.display_name ?? col.replaceAll('_', ' ')}</span>
                              <button
                                type="button"
                                onClick={() => toggleSymptom(col)}
                                aria-label={`Remove ${meta?.display_name ?? col}`}
                                className="rounded-full p-0.5 text-slate-muted hover:bg-royal-cobalt/15 hover:text-midnight-navy cursor-pointer"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </motion.span>
                          )
                        })}
                      </AnimatePresence>
                    </div>
                  )}

                  {validationMessage && (
                    <StatusBanner tone="caution" title="Validation Notice" description={validationMessage} />
                  )}

                  {submitError && (
                    <StatusBanner tone="urgent" title="Analysis Error" description={submitError} />
                  )}

                  {isAnalyzing && (
                    <div
                      aria-live="polite"
                      className="flex items-center gap-3 rounded-xl border border-royal-cobalt/20 bg-ice-blue/60 p-3.5 text-xs font-medium text-midnight-navy"
                    >
                      <Loader2 className="h-4 w-4 animate-spin text-royal-cobalt shrink-0" />
                      <span>{analysisStage}</span>
                    </div>
                  )}

                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full"
                    isLoading={isAnalyzing}
                    disabled={loadingCatalog || Boolean(catalogError)}
                    onClick={() => void handleAnalyze()}
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Analyze Symptoms
                  </Button>
                </Card>

                <Card surface="sand" padding="md" className="space-y-2">
                  <p className="font-display text-xs font-bold tracking-wide text-midnight-navy uppercase">
                    Safety & Clinical Limitations
                  </p>
                  <p className="text-xs leading-relaxed text-deep-ink/85">
                    MediCare uses supervised machine learning models trained on public symptom
                    records. Results cannot confirm any diagnosis. Seek qualified clinical care
                    for persistent, worsening, or alarming symptoms.
                  </p>
                </Card>
              </div>
            </div>
          </div>
        </Container>
      </div>
    </PageTransition>
  )
}
