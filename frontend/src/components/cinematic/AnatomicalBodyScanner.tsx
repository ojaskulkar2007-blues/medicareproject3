import { useReducedMotion } from 'framer-motion'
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
  cx: number
  cy: number
  labelX: number
  labelY: number
  align: 'left' | 'right'
}

const REGIONS: BodyRegionNode[] = [
  {
    category: 'Neurological',
    label: 'Neuro',
    systemName: 'Cranium & Nervous',
    cx: 120,
    cy: 44,
    labelX: 196,
    labelY: 36,
    align: 'right',
  },
  {
    category: 'Respiratory',
    label: 'Lungs',
    systemName: 'Airway & Thoracic',
    cx: 102,
    cy: 112,
    labelX: 18,
    labelY: 96,
    align: 'left',
  },
  {
    category: 'Cardiovascular',
    label: 'Cardio',
    systemName: 'Cardiac & Vascular',
    cx: 136,
    cy: 122,
    labelX: 196,
    labelY: 116,
    align: 'right',
  },
  {
    category: 'Digestive',
    label: 'GI',
    systemName: 'Abdominal & Digestive',
    cx: 120,
    cy: 164,
    labelX: 18,
    labelY: 168,
    align: 'left',
  },
  {
    category: 'Musculoskeletal',
    label: 'Joints',
    systemName: 'Spine & Locomotor',
    cx: 120,
    cy: 215,
    labelX: 196,
    labelY: 212,
    align: 'right',
  },
  {
    category: 'Skin',
    label: 'Skin',
    systemName: 'Dermal Layer',
    cx: 66,
    cy: 158,
    labelX: 18,
    labelY: 230,
    align: 'left',
  },
]

export function AnatomicalBodyScanner({
  activeCategory,
  onSelectCategory,
  categoryCounts,
}: AnatomicalBodyScannerProps) {
  const prefersReducedMotion = Boolean(useReducedMotion())

  return (
    <div className="clinical-glass relative overflow-hidden rounded-2xl p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p
            className="text-[10px] font-medium tracking-[0.2em] text-[#36D6C0] uppercase"
            style={{ fontFamily: 'var(--font-mono-tech)' }}
          >
            ANATOMICAL SYSTEM FILTER
          </p>
          <p className="text-xs text-[#9BA9BD]">
            Select a body zone to filter symptoms
          </p>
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

      {/* Holographic Silhouette Frame */}
      <div className="relative mx-auto flex h-[280px] w-full max-w-[260px] items-center justify-center overflow-hidden rounded-xl border border-[rgba(148,163,184,0.12)] bg-[#05070B]/85">
        <div className="clinical-grid-bg pointer-events-none absolute inset-0 opacity-70" />

        {!prefersReducedMotion && (
          <div
            className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-transparent via-[#36D6C0]/18 to-transparent"
            aria-hidden="true"
          />
        )}

        <svg viewBox="0 0 240 270" className="relative z-10 h-full w-full" aria-label="Interactive human anatomical region selector">
          <defs>
            <linearGradient id="bodyWireGrad" x1="120" y1="15" x2="120" y2="258" gradientUnits="userSpaceOnUse">
              <stop stopColor="#7B9CFF" stopOpacity="0.65" />
              <stop offset="0.55" stopColor="#36D6C0" stopOpacity="0.5" />
              <stop offset="1" stopColor="#7B9CFF" stopOpacity="0.25" />
            </linearGradient>
          </defs>

          {/* Educational Stylized Anatomical Torso & Head Silhouette */}
          <path
            d="M120 20 C134 20 144 30 144 45 C144 58 136 66 130 68 L131 78 C156 84 176 98 182 126 L192 178 C194 185 184 188 180 180 L166 132 L162 192 L166 254 L145 254 L138 198 L120 198 L102 198 L95 254 L74 254 L78 192 L74 132 L60 180 C56 188 46 185 48 178 L58 126 C64 98 84 84 109 78 L110 68 C104 66 96 58 96 45 C96 30 106 20 120 20 Z"
            fill="rgba(16, 23, 34, 0.72)"
            stroke="url(#bodyWireGrad)"
            strokeWidth="1.5"
          />

          {/* Central neural spine line */}
          <line
            x1="120"
            y1="56"
            x2="120"
            y2="198"
            stroke="#7B9CFF"
            strokeOpacity="0.28"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />

          {/* Interactive Anatomical System Nodes */}
          {REGIONS.map((region) => {
            const isActive = activeCategory === region.category
            const selectedCount = categoryCounts[region.category] ?? 0
            const hasSelected = selectedCount > 0

            return (
              <g key={region.category}>
                {/* Leader line */}
                <line
                  x1={region.cx}
                  y1={region.cy}
                  x2={region.labelX}
                  y2={region.labelY}
                  stroke={isActive || hasSelected ? '#36D6C0' : 'rgba(148,163,184,0.3)'}
                  strokeWidth={isActive ? '1.4' : '0.9'}
                  strokeDasharray={isActive ? undefined : '2 2'}
                />

                {/* Outer glow ring when active or symptoms picked */}
                {(isActive || hasSelected) && (
                  <circle
                    cx={region.cx}
                    cy={region.cy}
                    r={isActive ? 13 : 10}
                    fill={hasSelected ? 'rgba(54, 214, 192, 0.16)' : 'rgba(123, 156, 255, 0.18)'}
                    stroke={hasSelected ? '#36D6C0' : '#7B9CFF'}
                    strokeWidth="1"
                  />
                )}

                {/* Clickable target node */}
                <circle
                  cx={region.cx}
                  cy={region.cy}
                  r="6"
                  fill={hasSelected ? '#36D6C0' : isActive ? '#7B9CFF' : '#101722'}
                  stroke={hasSelected ? '#F4F7FC' : '#7B9CFF'}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  role="button"
                  tabIndex={0}
                  aria-label={`Filter ${region.systemName} symptoms (${selectedCount} selected)`}
                  onClick={() => onSelectCategory(isActive ? 'All' : region.category)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onSelectCategory(isActive ? 'All' : region.category)
                    }
                  }}
                />
              </g>
            )
          })}
        </svg>

        {/* Accessible HTML Overlay Region Labels */}
        {REGIONS.map((region) => {
          const isActive = activeCategory === region.category
          const selectedCount = categoryCounts[region.category] ?? 0
          return (
            <button
              key={`btn-${region.category}`}
              type="button"
              onClick={() => onSelectCategory(isActive ? 'All' : region.category)}
              style={{
                top: `${(region.labelY / 270) * 100}%`,
                left: region.align === 'left' ? '6px' : undefined,
                right: region.align === 'right' ? '6px' : undefined,
                transform: 'translateY(-50%)',
              }}
              className={cn(
                'absolute z-20 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium transition-all cursor-pointer',
                isActive
                  ? 'border-[#7B9CFF] bg-[#7B9CFF]/25 text-[#F4F7FC] shadow-[0_0_12px_rgba(123,156,255,0.35)]'
                  : selectedCount > 0
                    ? 'border-[#36D6C0]/55 bg-[#36D6C0]/15 text-[#6DF0DD]'
                    : 'border-[rgba(148,163,184,0.18)] bg-[#090D14]/90 text-[#9BA9BD] hover:border-[#7B9CFF]/50 hover:text-[#F4F7FC]',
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

      {/* General Systemic Quick Filter */}
      <div className="mt-3 flex items-center justify-between gap-2 text-xs">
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
