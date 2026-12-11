import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, BrainCircuit, ShieldCheck } from 'lucide-react'
import { CLINICAL_EASE } from '@/animations/motion'

const CAPABILITIES = [
  {
    code: 'CAPABILITY // 01',
    title: 'INTELLIGENT SYMPTOM ANALYSIS',
    icon: BrainCircuit,
    accentColor: '#7B9CFF',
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
            Insight That Helps You
            <br />
            Make More Informed Decisions.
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
              <motion.article
                key={card.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: CLINICAL_EASE }}
                className="group clinical-glass relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#7B9CFF]/45"
              >
                <div
                  className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full opacity-0 blur-[70px] transition-opacity duration-500 group-hover:opacity-100"
                  style={{ backgroundColor: `${card.accentColor}26` }}
                  aria-hidden="true"
                />

                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span
                      className="text-[11px] tracking-[0.18em] text-[#9BA9BD] uppercase"
                      style={{ fontFamily: 'var(--font-mono-tech)' }}
                    >
                      {card.code}
                    </span>
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(148,163,184,0.18)] bg-[#090D14]/80 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                      style={{ color: card.accentColor }}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                  </div>

                  <h3 className="mt-6 font-display text-lg font-semibold tracking-tight text-[#F4F7FC]">
                    {card.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-[#9BA9BD]">
                    {card.description}
                  </p>
                </div>

                <div className="mt-8 border-t border-[rgba(148,163,184,0.14)] pt-5">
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
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
