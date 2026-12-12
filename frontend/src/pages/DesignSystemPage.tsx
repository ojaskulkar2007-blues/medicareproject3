import { useState } from 'react'
import { Activity, ArrowRight, Check, ShieldAlert, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { BrandMark } from '@/components/ui/BrandMark'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { CircularScoreRing } from '@/components/ui/CircularScoreRing'
import { Container } from '@/components/ui/Container'
import { InputField, SelectField } from '@/components/ui/FormControls'
import { Modal } from '@/components/ui/Modal'
import { PageTransition, RevealSection } from '@/components/ui/MotionPrimitives'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatusBanner } from '@/components/ui/StatusBanner'
import { MedicalIntelligenceVisual } from '@/components/visuals/MedicalIntelligenceVisual'

const COLOR_SWATCHES = [
  { name: 'Primary Canvas', hex: '#05070B', style: { backgroundColor: '#05070B', color: '#F4F7FC' } },
  { name: 'Secondary Bg', hex: '#090D14', style: { backgroundColor: '#090D14', color: '#F4F7FC' } },
  { name: 'Elevated Surface', hex: '#101722', style: { backgroundColor: '#101722', color: '#F4F7FC' } },
  { name: 'Primary Accent', hex: '#7B9CFF', style: { backgroundColor: '#7B9CFF', color: '#05070B' } },
  { name: 'Clinical Teal', hex: '#36D6C0', style: { backgroundColor: '#36D6C0', color: '#05070B' } },
  { name: 'Soft Blue Glow', hex: '#456BFF', style: { backgroundColor: '#456BFF', color: '#F4F7FC' } },
  { name: 'Text Primary', hex: '#F4F7FC', style: { backgroundColor: '#F4F7FC', color: '#05070B' } },
  { name: 'Text Secondary', hex: '#9BA9BD', style: { backgroundColor: '#9BA9BD', color: '#05070B' } },
]

export function DesignSystemPage() {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <PageTransition>
      <div className="border-b border-[rgba(148,163,184,0.14)] bg-[#060910] py-12 sm:py-16">
        <Container className="space-y-4">
          <Badge variant="teal" icon={<Sparkles className="h-3.5 w-3.5" />}>
            MediCare Design Language v2.0
          </Badge>
          <h1 className="font-display text-4xl font-bold text-[#F4F7FC] sm:text-5xl">
            Cinematic Medical AI Design System
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#9BA9BD]">
            Obsidian dark clinical aesthetics uniting Space Grotesk &amp; Cormorant Garamond
            typography, physically based WebGL visuals, and high-contrast safety primitives.
          </p>
        </Container>
      </div>

      <div className="py-12 sm:py-16">
        <Container className="space-y-14">
          <RevealSection className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#F4F7FC]">Colour Palette</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {COLOR_SWATCHES.map((swatch) => (
                <div
                  key={swatch.name}
                  className="rounded-2xl border border-[rgba(148,163,184,0.2)] p-4 shadow-card"
                  style={swatch.style}
                >
                  <p className="font-display text-sm font-bold">{swatch.name}</p>
                  <p className="mt-1 font-mono text-xs opacity-80">{swatch.hex}</p>
                </div>
              ))}
            </div>
          </RevealSection>

          <RevealSection className="grid gap-8 lg:grid-cols-2">
            <Card surface="glass" interactive padding="lg" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#F4F7FC]">
                  Interactive Controls &amp; Badges
                </h2>
                <BrandMark size="sm" />
              </div>
              <div className="flex flex-wrap gap-3">
                <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Primary Action
                </Button>
                <Button variant="secondary">Elevated Dark</Button>
                <Button variant="teal">Clinical Teal</Button>
                <Button variant="outline" onClick={() => setModalOpen(true)}>
                  Open Modal
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <CircularScoreRing value={84} size={64} />
                <Badge variant="positive" icon={<Check className="h-3.5 w-3.5" />}>
                  Informational Positive
                </Badge>
                <Badge variant="caution" icon={<Activity className="h-3.5 w-3.5" />}>
                  Caution Notice
                </Badge>
                <Badge variant="urgent" icon={<ShieldAlert className="h-3.5 w-3.5" />}>
                  Urgent Warning
                </Badge>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  id="ds-symptom"
                  label="Symptom Filter"
                  placeholder="Search clinical terms..."
                  hint="Matches validated dataset features"
                />
                <SelectField id="ds-region" label="Emergency Localization">
                  <option value="IN">India (112 / 108)</option>
                  <option value="US">United States (911)</option>
                </SelectField>
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-10 w-full" />
              </div>
            </Card>

            <MedicalIntelligenceVisual />
          </RevealSection>

          <RevealSection className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#F4F7FC]">
              Clinical Safety Banners
            </h2>
            <StatusBanner
              tone="urgent"
              title="Immediate Medical Attention Notice (Red-Flag Demo)"
              description="Urgent warnings always render instantaneously without animation delay and display localized emergency contacts such as 112."
            />
            <StatusBanner
              tone="caution"
              title="Uncalibrated Model Score Notice"
              description="Outputs reflect pattern matching within the training vocabulary and are never diagnostic probabilities."
            />
          </RevealSection>
        </Container>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Accessible Clinical Dialog"
        subtitle="Keyboard Escape, backdrop click, and ARIA dialog attributes supported."
      >
        <p className="text-sm leading-relaxed text-[#9BA9BD]">
          Modal transitions respect system reduced-motion preferences while maintaining crisp
          contrast and readable spacing across desktop, tablet, and mobile viewports.
        </p>
      </Modal>
    </PageTransition>
  )
}
