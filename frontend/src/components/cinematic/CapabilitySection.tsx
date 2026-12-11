import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, BrainCircuit, ShieldCheck } from 'lucide-react'
import { CLINICAL_EASE } from '@/animations/motion'

const CAPABILITIES = [
  {
    code: 'CAPABILITY // 01',
    title: 'INTELLIGENT SYMPTOM ANALYSIS',
    icon: BrainCircuit,
    accentColor: '#6D8CFF',
    description:
      'Organize your symptoms and explore machine-learning-generated possibilities based on the information provided.',
    to: '/symptom-checker',
    linkLabel: 'Open Symptom Checker',
  },
  {
    code: 'CAPABILITY // 02',
    title: 'UNDERSTANDABLE HEALTH INFORMATION',
    icon: BookOpen,
    accentColor: '#35C6B0',
    description:
      'Explore structured information about diseases, symptoms, and relevant health concepts.',
    to: '/diseases',
    linkLabel: 'Browse Disease Library',
  },
  {
    code: 'CAPABILITY // 03',
    title: 'RESPONSIBLE HEALTH GUIDANCE',
    icon: ShieldCheck,
    accentColor: '#B8C9E8',
    description:
      'Access clear educational guidance while keeping professional medical evaluation at the center of healthcare decisions.',
    to: '/insights',
    linkLabel: 'Explore Health Insights',
  },
]

export function CapabilitySection() {
  return (
    <section
      id="medicare-experience"
      className="relative border-t border-white/10 bg-[#05070B] py-20 text-white sm:py-28"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#0B1220]/70 to-transparent"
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
            className="text-[11px] font-medium tracking-[0.22em] text-[#35C6B0] uppercase"
            style={{ fontFamily: 'var(--font-mono-tech)' }}
          >
            THE MEDICARE EXPERIENCE
          </p>

          <h2 className="hero-editorial-title font-semibold text-white">
            Insight That Helps You
            <br />
            Make More Informed Decisions.
          </h2>

          <p className="max-w-2xl text-[15px] leading-relaxed text-[#A1A1AA] sm:text-[17px]">
            Explore an intelligent approach to symptom analysis, accessible disease
            information, and responsible healthcare guidance.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-3">
            <Link
              to="/symptom-checker"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#6D8CFF] px-6 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#05070B] uppercase transition-all duration-200 hover:bg-[#89A2FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D8CFF]"
              style={{ fontFamily: 'var(--font-mono-tech)' }}
            >
              <span>CHECK YOUR SYMPTOMS</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              to="/analytics"
              className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.03] px-6 py-3.5 text-xs font-semibold tracking-[0.16em] text-white uppercase transition-all duration-200 hover:border-[#35C6B0]/60 hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35C6B0]"
              style={{ fontFamily: 'var(--font-mono-tech)' }}
            >
              <span>EXPLORE THE PLATFORM</span>
            </Link>
          </div>
        </motion.div>

        {/* Three Frosted Capability Cards */}
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {CAPABILITIES.map((card, idx) => {
            const Icon = card.icon
            return (
              <motion.article
                key={card.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.48, delay: idx * 0.08, ease: CLINICAL_EASE }}
                className="obsidian-glass group flex h-full flex-col justify-between rounded-2xl p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#6D8CFF]/45 hover:bg-white/[0.05] sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="text-[11px] tracking-[0.18em] text-[#A1A1AA]"
                      style={{ fontFamily: 'var(--font-mono-tech)' }}
                    >
                      {card.code}
                    </span>
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#0B1220] transition-transform duration-300 group-hover:scale-105"
                      style={{ color: card.accentColor }}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                  </div>

                  <h3
                    className="mt-6 text-xs font-semibold tracking-[0.18em] text-white uppercase"
                    style={{ fontFamily: 'var(--font-mono-tech)' }}
                  >
                    {card.title}
                  </h3>

                  <p className="mt-3 text-[15px] leading-relaxed text-[#A1A1AA]">
                    {card.description}
                  </p>
                </div>

                <div className="mt-7 border-t border-white/10 pt-5">
                  <Link
                    to={card.to}
                    className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.12em] text-[#B8C9E8] uppercase transition-colors group-hover:text-[#35C6B0]"
                    style={{ fontFamily: 'var(--font-mono-tech)' }}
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
