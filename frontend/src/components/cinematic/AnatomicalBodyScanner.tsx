import { useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import anatomyTorsoImg from '@/assets/images/anatomy-scanner-torso.webp'
import type { SymptomCategory } from '@/types'
import { cn } from '@/utils/cn'

interface AnatomicalBodyScannerProps {
  activeCategory: 'All' | SymptomCategory
  onSelectCategory: (cat: 'All' | SymptomCategory) => void
  categoryCounts: Record<SymptomCategory, number>
}

interface BodyRegionNode {
  category: SymptomCategory
  label: string
  systemName: string
  hint: string
  /** Normalized coordinates (percentage of container 3:4 box matching anatomy-scanner-torso.webp) */
  xPct: number
  yPct: number
  labelTopPct: number
  align: 'left' | 'right'
}

const REGIONS: BodyRegionNode[] = [
  {
    category: 'Neurological',
    label: 'Neuro',
    systemName: 'Cranium & Nervous System',
    hint: 'Headache, dizziness, numbness, tremors, visual changes',
    xPct: 50,
    yPct: 16.5,
    labelTopPct: 14,
    align: 'right',
  },
  {
    category: 'Respiratory',
    label: 'Lungs',
    systemName: 'Airway & Pulmonary Tract',
    hint: 'Cough, wheezing, congestion, shortness of breath',
    xPct: 41.5,
    yPct: 43,
    labelTopPct: 37,
    align: 'left',
  },
  {
    category: 'Cardiovascular',
    label: 'Cardio',
    systemName: 'Cardiac & Vascular Core',
    hint: 'Palpitations, chest pressure, irregular heart rate',
    xPct: 53.5,
    yPct: 48.5,
    labelTopPct: 47,
    align: 'right',
  },
  {
    category: 'Skin',
    label: 'Skin',
    systemName: 'Dermal & Epidermal Layer',
    hint: 'Rash, lesions, flushing, itching, dry patches',
    xPct: 24.5,
    yPct: 55.5,
    labelTopPct: 59,
    align: 'left',
  },
  {
    category: 'Digestive',
    label: 'GI',
    systemName: 'Abdominal & Digestive Tract',
    hint: 'Nausea, reflux, abdominal cramping, bloating',
    xPct: 49.5,
    yPct: 68,
    labelTopPct: 72,
    align: 'left',
  },
  {
    category: 'Musculoskeletal',
    label: 'Joints',
    systemName: 'Spine, Bones & Joints',
    hint: 'Back pain, stiffness, muscle ache, reduced mobility',
    xPct: 51,
    yPct: 81.5,
    labelTopPct: 82,
    align: 'right',
  },
]

export function AnatomicalBodyScanner({
  activeCategory,
  onSelectCategory,
  categoryCounts,
}: AnatomicalBodyScannerProps) {
  const prefersReducedMotion = Boolean(useReducedMotion())
  const [hoveredCategory, setHoveredCategory] = useState<SymptomCategory | null>(null)

  const highlightedMeta = REGIONS.find(
    (r) => r.category === (hoveredCategory ?? (activeCategory !== 'All' ? activeCategory : null)),
  )

  return (
    <div className="clinical-glass relative overflow-hidden rounded-3xl p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p
            className="text-[10px] font-medium tracking-[0.2em] text-[#36D6C0] uppercase"
            style={{ fontFamily: 'var(--font-mono-tech)' }}
          >
            ANATOMICAL ATLAS
          </p>
          <p className="text-xs text-[#9BA9BD]">Tap a biological zone to focus</p>
        </div>
        <button
          type="button"
          onClick={() => onSelectCategory('All')}
          className={cn(
            'rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
            activeCategory === 'All'
              ? 'border-[#36D6C0]/55 bg-[#36D6C0]/15 text-[#36D6C0]'
              : 'border-[rgba(148,163,184,0.2)] bg-[#090D14]/80 text-[#9BA9BD] hover:text-[#F4F7FC]',
          )}
        >
          All Zones
        </button>
      </div>

      {/* Nano Banana Translucent Borosilicate Anatomical Bust + Targeting Reticles */}
      <div className="relative mx-auto aspect-[3/4] w-full max-w-[290px] overflow-hidden rounded-2xl border border-[rgba(148,163,184,0.14)] bg-[#05070B]">
        <div className="clinical-grid-bg pointer-events-none absolute inset-0 opacity-60" />

        <img
          src={anatomyTorsoImg}
          alt="Translucent glass human anatomical silhouette illustrating internal systems"
          width={864}
          height={1152}
          className="masked-biophotonic pointer-events-none relative z-10 h-full w-full object-contain select-none"
        />

        {!prefersReducedMotion && (
          <div
            className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 z-20 h-10 bg-gradient-to-b from-transparent via-[#36D6C0]/20 to-transparent"
            aria-hidden="true"
          />
        )}

        {/* SVG Leader Conduits + Animated Target Nodes */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
          aria-hidden="true"
        >
          {REGIONS.map((region) => {
            const isActive = activeCategory === region.category || hoveredCategory === region.category
            const selectedCount = categoryCounts[region.category] ?? 0
            const hasSelected = selectedCount > 0
            const endX = region.align === 'left' ? 16 : 84

            return (
              <g key={region.category}>
                <line
                  x1={region.xPct}
                  y1={region.yPct}
                  x2={endX}
                  y2={region.labelTopPct}
                  stroke={hasSelected || isActive ? '#36D6C0' : 'rgba(148,163,184,0.34)'}
                  strokeWidth={isActive ? '0.55' : '0.32'}
                  strokeDasharray={isActive ? undefined : '1.2 1.2'}
                />
                {(isActive || hasSelected) && (
                  <circle
                    cx={region.xPct}
                    cy={region.yPct}
                    r={isActive ? '4.1' : '3.2'}
                    fill={hasSelected ? 'rgba(54,214,192,0.18)' : 'rgba(123,156,255,0.22)'}
                    stroke={hasSelected ? '#36D6C0' : '#7B9CFF'}
                    strokeWidth="0.45"
                  />
                )}
                <circle
                  cx={region.xPct}
                  cy={region.yPct}
                  r="1.75"
                  fill={hasSelected ? '#36D6C0' : isActive ? '#7B9CFF' : '#F4F7FC'}
                  stroke="#05070B"
                  strokeWidth="0.4"
                />
              </g>
            )
          })}
        </svg>

        {/* Accessible Clickable Region Pills */}
        {REGIONS.map((region) => {
          const isActive = activeCategory === region.category
          const selectedCount = categoryCounts[region.category] ?? 0
          return (
            <button
              key={`btn-${region.category}`}
              type="button"
              onMouseEnter={() => setHoveredCategory(region.category)}
              onMouseLeave={() => setHoveredCategory(null)}
              onFocus={() => setHoveredCategory(region.category)}
              onBlur={() => setHoveredCategory(null)}
              onClick={() => onSelectCategory(isActive ? 'All' : region.category)}
              aria-label={`Filter ${region.systemName} symptoms (${selectedCount} selected)`}
              style={{
                top: `${region.labelTopPct}%`,
                left: region.align === 'left' ? '6px' : undefined,
                right: region.align === 'right' ? '6px' : undefined,
                transform: 'translateY(-50%)',
              }}
              className={cn(
                'absolute z-30 inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-medium backdrop-blur-md transition-all cursor-pointer',
                isActive
                  ? 'border-[#7B9CFF] bg-[#7B9CFF]/25 text-[#F4F7FC] shadow-[0_0_16px_rgba(123,156,255,0.4)]'
                  : selectedCount > 0
                    ? 'border-[#36D6C0]/60 bg-[#36D6C0]/18 text-[#6DF0DD]'
                    : 'border-[rgba(148,163,184,0.2)] bg-[#090D14]/88 text-[#9BA9BD] hover:border-[#7B9CFF]/55 hover:text-[#F4F7FC]',
              )}
            >
              <span>{region.label}</span>
              {selectedCount > 0 && (
                <span className="rounded bg-[#36D6C0] px-1 text-[9px] font-bold text-[#05070B]">
                  {selectedCount}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Live Contextual Anatomical Telemetry Readout */}
      <div className="mt-3 rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#090D14]/85 p-3 text-xs">
        <p className="font-display text-xs font-semibold text-[#F4F7FC]">
          {highlightedMeta ? highlightedMeta.systemName : 'Whole-Body Diagnostic Atlas'}
        </p>
        <p className="mt-0.5 text-[11px] leading-snug text-[#9BA9BD]">
          {highlightedMeta
            ? highlightedMeta.hint
            : 'Hover or tap an anatomical system pin above to filter matching symptoms.'}
        </p>
      </div>

      {/* Systemic / General Quick Filter */}
      <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onClick={() =>
            onSelectCategory(activeCategory === 'General' ? 'All' : 'General')
          }
          className={cn(
            'flex w-full items-center justify-between rounded-xl border px-3 py-2 transition-colors cursor-pointer',
            activeCategory === 'General'
              ? 'border-[#7B9CFF]/55 bg-[#7B9CFF]/15 text-[#F4F7FC]'
              : 'border-[rgba(148,163,184,0.14)] bg-[#090D14]/80 text-[#9BA9BD] hover:text-[#F4F7FC]',
          )}
        >
          <span>Systemic / General Symptoms</span>
          <span
            className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-[#36D6C0] tabular-nums"
            style={{ fontFamily: 'var(--font-mono-tech)' }}
          >
            {categoryCounts.General ?? 0} selected
          </span>
        </button>
      </div>
    </div>
  )
}
