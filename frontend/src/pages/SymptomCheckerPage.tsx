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
import { AnatomicalBodyScanner } from '@/components/cinematic/AnatomicalBodyScanner'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { CircularScoreRing } from '@/components/ui/CircularScoreRing'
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
import neuroImg from '@/assets/images/category-neuro.webp'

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

const DURATION_OPTIONS = ['< 24 hours', '1-3 days', '4-7 days', '> 1 week'] as const
const SEVERITY_OPTIONS: Array<{ value: 'mild' | 'moderate' | 'severe'; label: string }> = [
  { value: 'mild', label: 'Mild' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'severe', label: 'Severe' },
]
const FREQUENCY_OPTIONS = ['Intermittent', 'Persistent', 'Worsening'] as const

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

  const categoryCounts = useMemo(() => {
    const counts: Record<SymptomCategory, number> = {
      General: 0,
      Respiratory: 0,
      Digestive: 0,
      Neurological: 0,
      Skin: 0,
      Musculoskeletal: 0,
      Cardiovascular: 0,
    }
    for (const col of selectedSymptoms) {
      const meta = symptomDisplayMap.get(col)
      if (meta && meta.category in counts) {
        counts[meta.category] += 1
      }
    }
    return counts
  }, [selectedSymptoms, symptomDisplayMap])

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
      {/* Atmospheric Seamless Header Strip */}
      <div className="relative overflow-hidden border-b border-[rgba(148,163,184,0.12)] bg-[#060910] py-10 sm:py-12">
        <img
          src={neuroImg}
          alt=""
          aria-hidden="true"
          className="masked-fade-right pointer-events-none absolute inset-y-0 right-0 hidden h-full w-1/2 object-cover opacity-28 lg:block"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060910] via-[#060910]/85 to-transparent" />

        <Container className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="cobalt" icon={<Sparkles className="h-3.5 w-3.5" />}>
                No Account Required
              </Badge>
              <span
                className="text-[11px] tracking-[0.18em] text-[#36D6C0] uppercase tabular-nums"
                style={{ fontFamily: 'var(--font-mono-tech)' }}
              >
                {catalog.length > 0 ? `${catalog.length} VALIDATED FEATURES` : 'LOADING VOCABULARY'}
              </span>
            </div>
            <h1 className="font-display text-3xl font-bold text-[#F4F7FC] sm:text-4xl lg:text-5xl">
              Symptom Analysis Workbench
            </h1>
            <p className="text-sm leading-relaxed text-[#9BA9BD] sm:text-base">
              Tap an anatomical region on the sculpted glass atlas or search curated dataset
              symptoms below. Emergency red flags evaluate independently before inference.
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
        </Container>
      </div>

      <div className="py-8 sm:py-12">
        <Container className="space-y-8">
          {/* Instant Independent Emergency Red-Flag Alert */}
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
                  <p className="text-xs opacity-85">{redFlagNotice.disclaimer}</p>
                </div>
              }
            />
          )}

          {/* 3-Zone Responsive Futuristic Diagnostic Layout */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Anatomical Atlas Context Panel */}
            <div className="lg:col-span-3">
              <div className="lg:sticky lg:top-24">
                <AnatomicalBodyScanner
                  activeCategory={activeCategory}
                  onSelectCategory={setActiveCategory}
                  categoryCounts={categoryCounts}
                />
              </div>
            </div>

            {/* Center Workspace: Search, Category Pills, Symptoms & Segmented Context */}
            <div className="space-y-6 lg:col-span-5">
              <Card surface="glass" padding="lg" className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-[#F4F7FC]">
                    1. Search &amp; Select Symptoms
                  </h2>
                  <span
                    className="text-[11px] font-medium text-[#9BA9BD] tabular-nums"
                    style={{ fontFamily: 'var(--font-mono-tech)' }}
                  >
                    {filteredSymptoms.length} shown
                  </span>
                </div>

                {/* Search Input + Animated Frosted Suggestions Dropdown */}
                <div className="relative">
                  <label htmlFor="symptom-search-input" className="sr-only">
                    Search symptoms
                  </label>
                  <div className="relative flex items-center">
                    <Search
                      className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#64748B]"
                      aria-hidden="true"
                    />
                    <input
                      id="symptom-search-input"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search symptoms (e.g., headache, fever, cough)..."
                      className="w-full rounded-xl border border-[rgba(148,163,184,0.22)] bg-[#090D14]/90 py-3 pr-4 pl-10 text-sm text-[#F4F7FC] placeholder:text-[#64748B] focus:border-[#7B9CFF] focus:bg-[#101722] focus:outline-none focus:ring-2 focus:ring-[#7B9CFF]/25"
                    />
                  </div>

                  {searchSuggestions.length > 0 && (
                    <div
                      role="listbox"
                      aria-label="Symptom suggestions"
                      className="clinical-glass-strong mt-2 rounded-xl p-1.5"
                    >
                      {searchSuggestions.map((item) => (
                        <button
                          key={item.dataset_column}
                          type="button"
                          role="option"
                          aria-selected={false}
                          onClick={() => addSymptomUnique(item.dataset_column)}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-[#7B9CFF]/15 cursor-pointer"
                        >
                          <span className="font-medium text-[#F4F7FC]">
                            {item.display_name}
                          </span>
                          <span className="flex items-center gap-2 text-xs text-[#9BA9BD]">
                            <span>{item.category}</span>
                            <Plus className="h-3.5 w-3.5 text-[#36D6C0]" />
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Animated LayoutId Clinical Category Filter Pills */}
                <div
                  role="tablist"
                  aria-label="Filter symptoms by clinical system"
                  className="flex flex-wrap gap-1.5"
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
                          'relative rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                          active
                            ? 'border-[#7B9CFF]/60 text-[#F4F7FC]'
                            : 'border-[rgba(148,163,184,0.16)] bg-[#090D14]/80 text-[#9BA9BD] hover:border-[rgba(148,163,184,0.3)] hover:text-[#F4F7FC]',
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="symptom-category-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 -z-10 rounded-full bg-[#7B9CFF]/20 shadow-[0_0_16px_rgba(123,156,255,0.25)]"
                          />
                        )}
                        <span>{category}</span>
                      </button>
                    )
                  })}
                </div>

                {/* Symptom Catalog Tiles */}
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
                  <div className="rounded-2xl border border-dashed border-[rgba(148,163,184,0.22)] bg-[#090D14]/70 p-6 text-center">
                    <AlertCircle className="mx-auto h-7 w-7 text-[#9BA9BD]" aria-hidden="true" />
                    <p className="mt-2 font-display text-sm font-bold text-[#F4F7FC]">
                      No matching validated symptom found
                    </p>
                    <p className="mt-1 text-xs text-[#9BA9BD]">
                      Only symptoms present in the trained dataset vocabulary can be processed by
                      the model. Try clearing your filter or searching a broader term.
                    </p>
                    {(searchQuery || activeCategory !== 'All') && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-3"
                        onClick={() => {
                          setSearchQuery('')
                          setActiveCategory('All')
                        }}
                      >
                        Reset search &amp; category
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="grid max-h-[400px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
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
                              ? 'border-[#36D6C0]/60 bg-[#36D6C0]/14 text-[#F4F7FC] shadow-[0_0_18px_rgba(54,214,192,0.18)]'
                              : 'border-[rgba(148,163,184,0.14)] bg-[#090D14]/75 text-[#E2E8F0] hover:border-[#7B9CFF]/45 hover:bg-[#101722]',
                          )}
                        >
                          <div className="min-w-0">
                            <span className="block truncate font-medium">
                              {item.display_name}
                            </span>
                            <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#9BA9BD]">
                              <span>{item.category}</span>
                              {item.is_red_flag && (
                                <span className="inline-flex items-center gap-0.5 font-semibold text-red-400">
                                  <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                                  Red-flag
                                </span>
                              )}
                            </span>
                          </div>
                          <span
                            className={cn(
                              'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors',
                              selected
                                ? 'border-[#36D6C0] bg-[#36D6C0] text-[#05070B]'
                                : 'border-[rgba(148,163,184,0.3)] bg-[#05070B] text-transparent',
                            )}
                            aria-hidden="true"
                          >
                            <Check className="h-3.5 w-3.5 stroke-[2.6]" />
                          </span>
                        </button>
                      )
                    })}
                    {filteredSymptoms.length > 80 && (
                      <p className="col-span-full pt-2 text-center text-xs text-[#9BA9BD]">
                        Showing first 80 matching symptoms — refine your search query to narrow
                        further.
                      </p>
                    )}
                  </div>
                )}
              </Card>

              {/* Context Details with Effortless Pill Controls */}
              <Card surface="glass" padding="lg" className="space-y-5">
                <div className="space-y-1">
                  <h2 className="font-display text-lg font-bold text-[#F4F7FC]">
                    2. Context &amp; Symptom Details
                  </h2>
                  <p className="text-xs leading-relaxed text-[#9BA9BD]">
                    <strong className="text-[#F4F7FC]">Model Input Transparency:</strong> Only
                    validated symptoms above feed the machine learning feature vector. Duration,
                    severity, frequency, and notes support safety screening and visit exports.
                  </p>
                </div>

                {/* Tactile Pill Selectors */}
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <span className="block text-xs font-semibold tracking-wider text-[#9BA9BD] uppercase">
                      Duration
                    </span>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Symptom duration">
                      {DURATION_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          aria-pressed={duration === opt}
                          onClick={() => setDuration(opt)}
                          className={cn(
                            'rounded-xl border px-3 py-2 text-xs font-medium transition-all cursor-pointer',
                            duration === opt
                              ? 'border-[#7B9CFF]/60 bg-[#7B9CFF]/18 text-[#F4F7FC]'
                              : 'border-[rgba(148,163,184,0.16)] bg-[#090D14]/80 text-[#9BA9BD] hover:text-[#F4F7FC]',
                          )}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <span className="block text-xs font-semibold tracking-wider text-[#9BA9BD] uppercase">
                        Severity
                      </span>
                      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Symptom severity">
                        {SEVERITY_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={severity === opt.value}
                            onClick={() => setSeverity(opt.value)}
                            className={cn(
                              'rounded-xl border px-2.5 py-2 text-xs font-medium transition-all cursor-pointer',
                              severity === opt.value
                                ? opt.value === 'severe'
                                  ? 'border-red-400/60 bg-red-500/20 text-red-200'
                                  : 'border-[#36D6C0]/60 bg-[#36D6C0]/16 text-[#6DF0DD]'
                                : 'border-[rgba(148,163,184,0.16)] bg-[#090D14]/80 text-[#9BA9BD] hover:text-[#F4F7FC]',
                            )}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-xs font-semibold tracking-wider text-[#9BA9BD] uppercase">
                        Pattern
                      </span>
                      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Symptom pattern">
                        {FREQUENCY_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            aria-pressed={frequency === opt}
                            onClick={() => setFrequency(opt)}
                            className={cn(
                              'rounded-xl border px-2 py-2 text-xs font-medium transition-all cursor-pointer truncate',
                              frequency === opt
                                ? 'border-[#7B9CFF]/60 bg-[#7B9CFF]/18 text-[#F4F7FC]'
                                : 'border-[rgba(148,163,184,0.16)] bg-[#090D14]/80 text-[#9BA9BD] hover:text-[#F4F7FC]',
                            )}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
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

            {/* Right Sticky Diagnostic Vector Summary & Submission Panel */}
            <div className="lg:col-span-4">
              <div className="space-y-5 lg:sticky lg:top-24">
                <Card surface="elevated" interactive padding="lg" className="space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p
                        className="text-[10px] tracking-[0.18em] text-[#7B9CFF] uppercase"
                        style={{ fontFamily: 'var(--font-mono-tech)' }}
                      >
                        SYMPTOM VECTOR
                      </p>
                      <h2 className="mt-1 font-display text-lg font-bold text-[#F4F7FC]">
                        Selected Symptoms ({selectedSymptoms.length})
                      </h2>
                      <p className="text-xs text-[#9BA9BD]">
                        Minimum {MIN_SYMPTOMS_REQUIRED} required for ML inference
                      </p>
                    </div>
                    <CircularScoreRing
                      value={completenessScore}
                      size={66}
                      strokeWidth={5}
                      accentColor={completenessScore >= 70 ? '#36D6C0' : '#7B9CFF'}
                      sublabel="READY"
                    />
                  </div>

                  {/* Animated Selected Symptom Chips */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#9BA9BD]">
                        Active Input Features
                      </span>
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

                    {selectedSymptoms.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[rgba(148,163,184,0.22)] bg-[#090D14]/70 p-5 text-center text-xs text-[#9BA9BD]">
                        Select symptoms from the catalog or anatomical map to populate your feature vector.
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
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#7B9CFF]/40 bg-[#7B9CFF]/15 px-3 py-1.5 text-xs font-medium text-[#F4F7FC]"
                              >
                                <span>{meta?.display_name ?? col.replaceAll('_', ' ')}</span>
                                <button
                                  type="button"
                                  onClick={() => toggleSymptom(col)}
                                  aria-label={`Remove ${meta?.display_name ?? col}`}
                                  className="rounded-full p-0.5 text-[#9BA9BD] hover:bg-white/15 hover:text-white cursor-pointer"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </motion.span>
                            )
                          })}
                        </AnimatePresence>
                      </div>
                    )}
                  </div>

                  {validationMessage && (
                    <StatusBanner
                      tone="caution"
                      title="Validation Notice"
                      description={validationMessage}
                    />
                  )}

                  {submitError && (
                    <StatusBanner
                      tone="urgent"
                      title="Analysis Error"
                      description={submitError}
                    />
                  )}

                  {isAnalyzing && (
                    <div
                      aria-live="polite"
                      className="flex items-center gap-3 rounded-xl border border-[#7B9CFF]/35 bg-[#7B9CFF]/12 p-3.5 text-xs font-medium text-[#F4F7FC]"
                    >
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#36D6C0]" />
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
                  <p className="font-display text-xs font-bold tracking-wider text-amber-300 uppercase">
                    Safety &amp; Clinical Limitations
                  </p>
                  <p className="text-xs leading-relaxed text-[#E2E8F0]">
                    MediCare uses supervised machine learning models trained on public symptom
                    records. Results are educational rankings and cannot confirm any diagnosis.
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
