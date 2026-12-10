import { useState } from 'react'
import { Activity, ArrowRight, Check, ShieldAlert, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { BrandMark } from '@/components/ui/BrandMark'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { InputField, SelectField } from '@/components/ui/FormControls'
import { Modal } from '@/components/ui/Modal'
import { PageTransition, RevealSection } from '@/components/ui/MotionPrimitives'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatusBanner } from '@/components/ui/StatusBanner'
import { MedicalIntelligenceVisual } from '@/components/visuals/MedicalIntelligenceVisual'

const COLOR_SWATCHES = [
  { name: 'Midnight Navy', hex: '#101D35', className: 'bg-midnight-navy text-pure-white' },
  { name: 'Deep Ink', hex: '#17243B', className: 'bg-deep-ink text-pure-white' },
  { name: 'Royal Cobalt', hex: '#355CEB', className: 'bg-royal-cobalt text-pure-white' },
  { name: 'Medical Teal', hex: '#21A89A', className: 'bg-medical-teal text-pure-white' },
  { name: 'Porcelain', hex: '#F8F9F7', className: 'bg-porcelain text-midnight-navy border border-border-subtle' },
  { name: 'Soft Blue Grey', hex: '#EFF3F8', className: 'bg-soft-blue-grey text-midnight-navy' },
  { name: 'Mint', hex: '#DFF5EE', className: 'bg-mint text-midnight-navy' },
  { name: 'Ice Blue', hex: '#E5EEFF', className: 'bg-ice-blue text-midnight-navy' },
  { name: 'Warm Sand', hex: '#F3EFE7', className: 'bg-warm-sand text-midnight-navy' },
]

export function DesignSystemPage() {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <PageTransition>
      <div className="py-12 sm:py-16">
        <Container className="space-y-14">
          <div className="space-y-4">
            <Badge variant="teal" icon={<Sparkles className="h-3.5 w-3.5" />}>
              MediCare Design Language v1.0
            </Badge>
            <h1 className="font-display text-4xl font-extrabold text-midnight-navy sm:text-5xl">
              Premium Clinical Intelligence Design System
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-slate-muted">
              Editorial healthcare aesthetic combining Manrope display typography, Inter
              interface controls, calm porcelain surfaces, and purposeful Framer Motion primitives.
            </p>
          </div>

          <RevealSection className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-midnight-navy">Colour Palette</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {COLOR_SWATCHES.map((swatch) => (
                <div
                  key={swatch.name}
                  className={`rounded-2xl p-4 shadow-card ${swatch.className}`}
                >
                  <p className="font-display text-sm font-bold">{swatch.name}</p>
                  <p className="mt-1 font-mono text-xs opacity-80">{swatch.hex}</p>
                </div>
              ))}
            </div>
          </RevealSection>

          <RevealSection className="grid gap-8 lg:grid-cols-2">
            <Card surface="elevated" padding="lg" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-midnight-navy">
                  Interactive Controls & Badges
                </h2>
                <BrandMark size="sm" />
              </div>
              <div className="flex flex-wrap gap-3">
                <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Primary Action
                </Button>
                <Button variant="secondary">Midnight Secondary</Button>
                <Button variant="teal">Clinical Teal</Button>
                <Button variant="outline" onClick={() => setModalOpen(true)}>
                  Open Modal
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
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
            <h2 className="font-display text-2xl font-bold text-midnight-navy">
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
        <p className="text-sm leading-relaxed text-slate-muted">
          Modal transitions respect system reduced-motion preferences while maintaining crisp
          contrast and readable spacing across desktop, tablet, and mobile viewports.
        </p>
      </Modal>
    </PageTransition>
  )
}
