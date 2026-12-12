import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, BrainCircuit, ShieldCheck } from 'lucide-react'
import { CLINICAL_EASE } from '@/animations/motion'
import { SpotlightCard } from '@/components/vfx/SpotlightCard'
import neuroImg from '@/assets/images/category-neuro.webp'
import microImg from '@/assets/images/category-cellular-micro.webp'
import cardioImg from '@/assets/images/category-cardio-resp.webp'

const CAPABILITIES = [
  {
    code: 'CAPABILITY // 01',
    title: 'INTELLIGENT SYMPTOM ANALYSIS',
    icon: BrainCircuit,
    accentColor: '#7B9CFF',
    image: neuroImg,
    imageAlt: 'Biophotonic neural synapse connections representing multi-symptom analysis',
    description:
      'Organize your symptoms and explore machine-learning-generated possibilities based on verified vocabulary features.',
    to: '/symptom-checker',
    linkLabel: 'Open Symptom Checker',
  },
  {
    code: 'CAPABILITY // 02',
    title: 'UNDERSTANDABLE HEALTH INFORMATION',
    icon: BookOpen,
    accentColor: '#36D6C0',
    image: microImg,
    imageAlt: 'Microscopic borosilicate biological cellular structures representing curated medical knowledge',
    description:
      'Explore structured educational summaries on diseases, symptoms, risk factors, and established public health sources.',
    to: '/diseases',
    linkLabel: 'Browse Disease Library',
  },
  {
    code: 'CAPABILITY // 03',
    title: 'RESPONSIBLE HEALTH GUIDANCE',
    icon: ShieldCheck,
    accentColor: '#9BA9BD',
    image: cardioImg,
    imageAlt: 'Sculptural translucent pulmonary and cardiac core representing clinical safety guardrails',
    description:
      'Access independent urgent warning screening and transparent limitations that keep clinicians at the center of care.',
    to: '/insights',
    linkLabel: 'Explore Health Insights',
  },
]

export function CapabilitySection() {
  return (
    <section
      id="medicare-experience"
      className="relative scroll-mt-20 border-t border-[rgba(148,163,184,0.14)] bg-[#05070B] py-20 text-[#F4F7FC] sm:py-28"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#090D14] to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: CLINICAL_EASE }}
          className="max-w-3xl space-y-5"
        >
          <p
            className="text-[11px] font-medium tracking-[0.22em] text-[#36D6C0] uppercase"
            style={{ fontFamily: 'var(--font-mono-tech)' }}
          >
            THE MEDICARE EXPERIENCE
          </p>

          <h2 className="hero-editorial-title font-semibold text-[#F4F7FC]">
            Insight That Helps You{' '}
            <br />
            Make More Informed{' '}
            <br />
            Decisions.
          </h2>

          <p className="max-w-2xl text-[15px] leading-relaxed text-[#9BA9BD] sm:text-[17px]">
            Explore an intelligent approach to symptom analysis, accessible disease
            information, and responsible healthcare guidance.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-3">
            <Link
              to="/symptom-checker"
              className="btn-light-sweep inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#7B9CFF] to-[#456BFF] px-6 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#05070B] uppercase shadow-[0_0_28px_rgba(69,107,255,0.3)] transition-all duration-200 hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B9CFF]"
              style={{ fontFamily: 'var(--font-mono-tech)' }}
            >
              <span>CHECK YOUR SYMPTOMS</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              to="/analytics"
              className="inline-flex items-center gap-2.5 rounded-full border border-[rgba(148,163,184,0.22)] bg-[rgba(20,30,44,0.65)] px-6 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#F4F7FC] uppercase backdrop-blur-md transition-all duration-200 hover:border-[#36D6C0]/60 hover:bg-[#101722] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#36D6C0]"
              style={{ fontFamily: 'var(--font-mono-tech)' }}
            >
              <span>EXPLORE THE PLATFORM</span>
            </Link>
          </div>
        </motion.div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {CAPABILITIES.map((card, idx) => {
            const Icon = card.icon
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: CLINICAL_EASE }}
                className="h-full"
              >
                <SpotlightCard className="group flex h-full flex-col overflow-hidden p-0">
                  {/* Top Dark-Studio Nano Banana Art Plate smoothly faded into card */}
                  <div className="relative h-44 w-full overflow-hidden bg-[#05070B]">
                    <img
                      src={card.image}
                      alt={card.imageAlt}
                      width={1344}
                      height={756}
                      loading="lazy"
                      className="masked-fade-bottom h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#101722]/90 to-transparent" />
                    <div className="absolute top-4 left-5 right-5 flex items-center justify-between">
                      <span
                        className="rounded-full border border-[rgba(148,163,184,0.22)] bg-[#05070B]/80 px-2.5 py-1 text-[10px] tracking-[0.18em] text-[#F4F7FC] uppercase backdrop-blur-md"
                        style={{ fontFamily: 'var(--font-mono-tech)' }}
                      >
                        {card.code}
                      </span>
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-[rgba(148,163,184,0.24)] bg-[#05070B]/80 backdrop-blur-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                        style={{ color: card.accentColor }}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6 pt-3">
                    <div>
                      <h3 className="font-display text-lg font-semibold tracking-tight text-[#F4F7FC]">
                        {card.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#9BA9BD]">
                        {card.description}
                      </p>
                    </div>

                    <div className="mt-7 border-t border-[rgba(148,163,184,0.14)] pt-4">
                      <Link
                        to={card.to}
                        className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase transition-colors hover:brightness-125"
                        style={{
                          color: card.accentColor,
                          fontFamily: 'var(--font-mono-tech)',
                        }}
                      >
                        <span>{card.linkLabel}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
