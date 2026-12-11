import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { MedicalIntelligenceScene } from '@/components/cinematic/MedicalIntelligenceScene'
import { api, type HealthResponse } from '@/services/api'

interface ScrollExperienceProps {
  reducedMotion: boolean
  onSceneProgress: (pct: number) => void
  onSceneReady: () => void
}

function bandOpacity(p: number, fadeInStart: number, fullStart: number, fullEnd: number, fadeOutEnd: number): number {
  if (p <= fadeInStart || p >= fadeOutEnd) return 0
  if (p >= fullStart && p <= fullEnd) return 1
  if (p < fullStart) return (p - fadeInStart) / (fullStart - fadeInStart)
  return 1 - (p - fullEnd) / (fadeOutEnd - fullEnd)
}

export function ScrollExperience({
  reducedMotion,
  onSceneProgress,
  onSceneReady,
}: ScrollExperienceProps) {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const stageContainerRef = useRef<HTMLDivElement | null>(null)

  // Frequently changing scroll progress kept in refs to avoid 60fps React rerenders
  const targetProgressRef = useRef(0)
  const smoothProgressRef = useRef(0)

  const stage1Ref = useRef<HTMLDivElement | null>(null)
  const stage2Ref = useRef<HTMLDivElement | null>(null)
  const stage3Ref = useRef<HTMLDivElement | null>(null)
  const progressBarRef = useRef<HTMLDivElement | null>(null)

  const [isHeroVisible, setIsHeroVisible] = useState(true)
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [healthChecked, setHealthChecked] = useState(false)

  // Query real backend model status cleanly without faking availability
  useEffect(() => {
    let active = true
    api
      .getHealth()
      .then((res) => {
        if (active) setHealth(res)
      })
      .catch(() => {
        if (active) setHealth(null)
      })
      .finally(() => {
        if (active) setHealthChecked(true)
      })
    return () => {
      active = false
    }
  }, [])

  // Pause 3D rendering when scrolled below the hero stage
  useEffect(() => {
    const el = trackRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting)
        setIsHeroVisible(visible)
      },
      { threshold: 0.02 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Passive scroll listener + rAF interpolation updating DOM opacity/transforms directly
  useEffect(() => {
    let rafId: number | null = null
    let disposed = false

    const computeScrollTarget = () => {
      const el = trackRef.current
      if (!el) return 0
      const rect = el.getBoundingClientRect()
      const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight)
      const scrolled = Math.max(0, -rect.top)
      return Math.min(1, scrolled / maxScroll)
    }

    const applyStageDOM = (p: number) => {
      // Stage 1 (0%–25%): visible immediately at 0.0, fades away cleanly past 25%
      const o1 = p <= 0.22 ? 1 : p >= 0.34 ? 0 : 1 - (p - 0.22) / 0.12
      // Stage 2 (35%–60%): fades in 0.28..0.35, holds 0.35..0.60, fades out 0.60..0.67
      const o2 = bandOpacity(p, 0.27, 0.35, 0.58, 0.66)
      // Stage 3 (65%–90%): fades in 0.62..0.68, holds 0.68..0.88, fades out 0.88..0.93
      const o3 = bandOpacity(p, 0.61, 0.68, 0.87, 0.92)

      if (stage1Ref.current) {
        stage1Ref.current.style.opacity = o1.toFixed(3)
        stage1Ref.current.style.transform = `translate3d(0, ${(1 - o1) * -18}px, 0)`
        stage1Ref.current.style.pointerEvents = o1 > 0.2 ? 'auto' : 'none'
      }
      if (stage2Ref.current) {
        stage2Ref.current.style.opacity = o2.toFixed(3)
        stage2Ref.current.style.transform = `translate3d(0, ${(1 - o2) * 18}px, 0)`
        stage2Ref.current.style.pointerEvents = o2 > 0.2 ? 'auto' : 'none'
      }
      if (stage3Ref.current) {
        stage3Ref.current.style.opacity = o3.toFixed(3)
        stage3Ref.current.style.transform = `translate3d(0, ${(1 - o3) * 18}px, 0)`
        stage3Ref.current.style.pointerEvents = o3 > 0.2 ? 'auto' : 'none'
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`
      }
    }

    const tick = () => {
      rafId = null
      if (disposed) return
      const target = targetProgressRef.current
      const current = smoothProgressRef.current
      const next = reducedMotion
        ? target
        : current + (target - current) * 0.11

      smoothProgressRef.current = Math.abs(target - next) < 0.0005 ? target : next
      applyStageDOM(smoothProgressRef.current)

      if (Math.abs(target - smoothProgressRef.current) >= 0.0005 && !reducedMotion) {
        rafId = requestAnimationFrame(tick)
      }
    }

    const onScroll = () => {
      targetProgressRef.current = computeScrollTarget()
      if (reducedMotion) {
        smoothProgressRef.current = targetProgressRef.current
        applyStageDOM(smoothProgressRef.current)
        return
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(tick)
      }
    }

    targetProgressRef.current = computeScrollTarget()
    smoothProgressRef.current = targetProgressRef.current
    applyStageDOM(smoothProgressRef.current)

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      disposed = true
      if (rafId !== null) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [reducedMotion])

  const engineLabel = !healthChecked
    ? 'VERIFYING'
    : health?.status === 'ok'
      ? 'ACTIVE'
      : 'STANDBY'

  const modelStatusLabel = !healthChecked
    ? 'CHECKING'
    : health?.ml_ready
      ? 'READY'
      : health
        ? 'NOT TRAINED'
        : 'OFFLINE'

  return (
    <section
      ref={trackRef}
      aria-label="MediCare 3D Medical Intelligence Scroll Showcase"
      className="relative h-[340vh] w-full bg-[#05070B] md:h-[450vh]"
    >
      {/* Sticky 100vh viewport stage */}
      <div
        ref={stageContainerRef}
        className="sticky top-0 h-screen w-full overflow-hidden bg-[#05070B]"
      >
        {/* Background 3D WebGL Canvas */}
        <div className="absolute inset-0">
          <MedicalIntelligenceScene
            progressRef={smoothProgressRef}
            isHeroVisible={isHeroVisible}
            reducedMotion={reducedMotion}
            onProgress={onSceneProgress}
            onReady={onSceneReady}
          />
        </div>

        {/* Mobile lower scrim ensuring editorial copy never collides visually with the upper 3D core */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#05070B] via-[#05070B]/75 to-transparent md:hidden"
          aria-hidden="true"
        />

        {/* Editorial Stages Overlay Container */}
        <div className="pointer-events-none relative z-10 mx-auto flex h-full w-full max-w-[1440px] items-end px-5 pt-24 pb-8 sm:px-8 md:items-center md:pb-12 lg:px-12">
          {/* STAGE 1 — INTRODUCTION (0%–25%) */}
          <div
            ref={stage1Ref}
            data-testid="scroll-stage-1"
            className="flex w-full flex-col justify-end gap-6 transition-none md:flex-row md:items-end md:justify-between"
            style={{ opacity: 1 }}
          >
            <div className="max-w-xl space-y-4 md:my-auto md:pb-8">
              <p
                className="text-[11px] font-medium tracking-[0.22em] text-[#36D6C0] uppercase"
                style={{ fontFamily: 'var(--font-mono-tech)' }}
              >
                01 / MEDICAL INTELLIGENCE
              </p>
              <h1 className="hero-editorial-title font-semibold text-[#F4F7FC]">
                Intelligence That{' '}
                <br />
                Understands Health.
              </h1>
              <p className="max-w-lg text-[15px] leading-relaxed text-[#9BA9BD] sm:text-[17px]">
                Explore an intelligent approach to symptom analysis, machine learning and
                medical information — designed to make complex health data easier to understand.
              </p>
              <div className="pointer-events-auto flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/symptom-checker"
                  className="btn-light-sweep inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#7B9CFF]/60 bg-gradient-to-r from-[#7B9CFF] to-[#456BFF] px-5 text-sm font-semibold text-[#05070B] shadow-[0_0_24px_rgba(69,107,255,0.3)] transition-all duration-200 hover:shadow-[0_0_32px_rgba(123,156,255,0.48)] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B9CFF]"
                >
                  <span>Start Symptom Analysis</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#medicare-experience"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-[rgba(148,163,184,0.22)] bg-[rgba(20,30,44,0.55)] px-5 text-sm font-medium text-[#F4F7FC] backdrop-blur-md transition-all duration-200 hover:border-[#7B9CFF]/60 hover:bg-[rgba(123,156,255,0.1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B9CFF]"
                >
                  Explore MediCare
                </a>
              </div>
              <div className="flex items-center gap-3 pt-1">
                <span className="h-[1px] w-7 bg-[#7B9CFF]" aria-hidden="true" />
                <span
                  className="text-[11px] tracking-[0.2em] text-[#9BA9BD] uppercase"
                  style={{ fontFamily: 'var(--font-mono-tech)' }}
                >
                  AI-POWERED SYMPTOM ANALYSIS
                </span>
              </div>
            </div>

            {/* Bottom-right compact frosted status panel + scroll cue */}
            <div className="flex flex-col items-start gap-4 md:items-end">
              <div
                className="obsidian-glass pointer-events-auto w-full max-w-xs rounded-2xl p-4 sm:p-5"
                aria-label="Live intelligence engine status"
              >
                <dl
                  className="space-y-2 text-[11px] tracking-[0.16em]"
                  style={{ fontFamily: 'var(--font-mono-tech)' }}
                >
                  <div className="flex items-center justify-between gap-6">
                    <dt className="text-[#A1A1AA]">INTELLIGENCE ENGINE</dt>
                    <dd className="flex items-center gap-1.5 font-semibold text-[#35C6B0]">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          engineLabel === 'ACTIVE' ? 'bg-[#35C6B0]' : 'bg-amber-400'
                        }`}
                        aria-hidden="true"
                      />
                      {engineLabel}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-6 border-t border-white/10 pt-2">
                    <dt className="text-[#A1A1AA]">ANALYSIS MODE</dt>
                    <dd className="font-medium text-[#B8C9E8]">SYMPTOM-BASED</dd>
                  </div>
                  <div className="flex items-center justify-between gap-6 border-t border-white/10 pt-2">
                    <dt className="text-[#A1A1AA]">MODEL STATUS</dt>
                    <dd
                      className={`font-semibold ${
                        modelStatusLabel === 'READY' ? 'text-[#6D8CFF]' : 'text-[#A1A1AA]'
                      }`}
                    >
                      {modelStatusLabel}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex items-center gap-2 text-[#A1A1AA]">
                <span
                  className="text-[11px] tracking-[0.2em] uppercase"
                  style={{ fontFamily: 'var(--font-mono-tech)' }}
                >
                  SCROLL TO EXPLORE
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-[#35C6B0] ${reducedMotion ? '' : 'animate-bounce'}`}
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {/* STAGE 2 — ASSEMBLY (35%–60%) */}
          <div
            ref={stage2Ref}
            data-testid="scroll-stage-2"
            className="absolute inset-x-0 bottom-10 mx-auto flex max-w-[1440px] flex-col justify-between gap-6 px-5 sm:px-8 md:inset-y-0 md:flex-row md:items-center lg:px-12"
            style={{ opacity: 0, pointerEvents: 'none' }}
          >
            <div className="max-w-xl space-y-4">
              <p
                className="text-[11px] font-medium tracking-[0.22em] text-[#6D8CFF] uppercase"
                style={{ fontFamily: 'var(--font-mono-tech)' }}
              >
                02 / INTELLIGENT ANALYSIS
              </p>
              <h2 className="hero-editorial-title font-semibold text-white">
                Every Symptom.
                <br />
                Part of a Bigger Picture.
              </h2>
              <p className="max-w-lg text-[15px] leading-relaxed text-[#C4CEDE] sm:text-[17px]">
                MediCare organizes selected symptoms and analyzes their relationships to
                generate ranked possibilities and meaningful information.
              </p>
            </div>

            <div
              className="obsidian-glass hidden max-w-xs space-y-2.5 rounded-2xl p-4 text-[11px] tracking-[0.18em] text-[#B8C9E8] md:block"
              style={{ fontFamily: 'var(--font-mono-tech)' }}
            >
              <p className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#6D8CFF]" aria-hidden="true" />
                STRUCTURED SYMPTOM INPUT
              </p>
              <p className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#35C6B0]" aria-hidden="true" />
                MACHINE LEARNING ANALYSIS
              </p>
              <p className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B8C9E8]" aria-hidden="true" />
                RANKED POSSIBILITIES
              </p>
            </div>
          </div>

          {/* STAGE 3 — MACRO DETAIL (65%–90%) */}
          <div
            ref={stage3Ref}
            data-testid="scroll-stage-3"
            className="absolute inset-x-0 bottom-10 mx-auto flex max-w-[1440px] justify-start px-5 sm:px-8 md:inset-y-0 md:items-center md:justify-end lg:px-12"
            style={{ opacity: 0, pointerEvents: 'none' }}
          >
            <div className="max-w-xl space-y-4 md:text-right">
              <p
                className="text-[11px] font-medium tracking-[0.22em] text-[#35C6B0] uppercase"
                style={{ fontFamily: 'var(--font-mono-tech)' }}
              >
                03 / CLINICAL CLARITY
              </p>
              <h2 className="hero-editorial-title font-semibold text-white">
                Technology With
                <br />
                Human Understanding.
              </h2>
              <p className="max-w-lg text-[15px] leading-relaxed text-[#C4CEDE] sm:text-[17px] md:ml-auto">
                Explore understandable health information, transparent insights, and
                responsible guidance designed to support informed conversations.
              </p>
              <div className="pt-2 md:ml-auto md:max-w-sm">
                <div className="h-[1px] w-full bg-white/15" aria-hidden="true" />
                <p
                  className="mt-3 text-[11px] tracking-[0.19em] text-[#B8C9E8] uppercase"
                  style={{ fontFamily: 'var(--font-mono-tech)' }}
                >
                  DESIGNED FOR RESPONSIBLE HEALTH INFORMATION
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Fine scroll progression hairline */}
        <div
          className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 h-[2px] bg-white/10"
          aria-hidden="true"
        >
          <div
            ref={progressBarRef}
            className="h-full origin-left bg-gradient-to-r from-[#6D8CFF] to-[#35C6B0]"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>
    </section>
  )
}
