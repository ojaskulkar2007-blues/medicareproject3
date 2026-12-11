import { lazy, Suspense } from 'react'
import { Activity, BrainCircuit, ShieldCheck } from 'lucide-react'

const OrbitalScanner3D = lazy(() =>
  import('@/components/3d/OrbitalScanner3D').then((m) => ({
    default: m.OrbitalScanner3D,
  })),
)

export function MedicalIntelligenceVisual() {
  return (
    <div
      className="clinical-glass relative flex min-h-[340px] w-full flex-col justify-between overflow-hidden rounded-3xl p-6 text-[#F4F7FC]"
      aria-label="MediCare AI neural medical core preview"
    >
      <div className="clinical-grid-bg pointer-events-none absolute inset-0 opacity-60" />

      <div className="relative z-10 flex items-center justify-between">
        <span
          className="text-[11px] font-medium tracking-[0.2em] text-[#36D6C0] uppercase"
          style={{ fontFamily: 'var(--font-mono-tech)' }}
        >
          NEURAL CORE // V2
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7B9CFF]/30 bg-[#7B9CFF]/10 px-2.5 py-1 text-[10px] text-[#B4C8FF]">
          <Activity className="h-3 w-3 text-[#36D6C0]" />
          Active WebGL Telemetry
        </span>
      </div>

      <div className="relative z-10 my-2 h-52 w-full">
        <Suspense fallback={<div className="h-full w-full animate-pulse rounded-2xl bg-[#090D14]" />}>
          <OrbitalScanner3D />
        </Suspense>
      </div>

      <div className="relative z-10 grid grid-cols-2 gap-3 border-t border-[rgba(148,163,184,0.14)] pt-4 text-xs">
        <div className="flex items-center gap-2 text-[#9BA9BD]">
          <BrainCircuit className="h-4 w-4 text-[#7B9CFF]" aria-hidden="true" />
          <span>Multi-Model Classifier</span>
        </div>
        <div className="flex items-center justify-end gap-2 text-[#9BA9BD]">
          <ShieldCheck className="h-4 w-4 text-[#36D6C0]" aria-hidden="true" />
          <span>Red-Flag Guardrail</span>
        </div>
      </div>
    </div>
  )
}
