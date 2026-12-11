import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

interface AmbientParticle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  color: string
  alpha: number
}

export function AmbientMedicalBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const prefersReducedMotion = Boolean(useReducedMotion())

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || prefersReducedMotion) return

    let ctx: CanvasRenderingContext2D | null = null
    try {
      ctx = canvas.getContext('2d')
    } catch {
      ctx = null
    }
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    const isMobile = width < 768
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const count = isMobile ? 14 : 28

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const particles: AmbientParticle[] = Array.from({ length: count }, (_, idx) => {
      const seed = (idx * 9301 + 49297) % 233280
      const r1 = seed / 233280
      const r2 = ((seed * 7 + 13) % 233280) / 233280
      return {
        x: r1 * width,
        y: r2 * height,
        vx: ((idx % 2 === 0 ? 1 : -1) * (0.12 + r1 * 0.16)),
        vy: ((idx % 3 === 0 ? -1 : 1) * (0.1 + r2 * 0.14)),
        radius: 1.1 + (idx % 3) * 0.65,
        color: idx % 3 === 0 ? '54, 214, 192' : '123, 156, 255',
        alpha: 0.24 + r1 * 0.28,
      }
    })

    let rafId: number | null = null
    let isTabHidden = typeof document !== 'undefined' && document.hidden

    const step = () => {
      rafId = null
      if (isTabHidden || !ctx) return

      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy

        if (p.x < -10) p.x = width + 10
        if (p.x > width + 10) p.x = -10
        if (p.y < -10) p.y = height + 10
        if (p.y > height + 10) p.y = -10

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`
        ctx.fill()

        // Connect close particles with subtle clinical neural lines
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j]
          const dx = p.x - q.x
          const dy = p.y - q.y
          const dist = Math.hypot(dx, dy)
          if (dist < 145) {
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(q.x, q.y)
            ctx.strokeStyle = `rgba(123, 156, 255, ${(1 - dist / 145) * 0.085})`
            ctx.lineWidth = 0.75
            ctx.stroke()
          }
        }
      }

      rafId = requestAnimationFrame(step)
    }

    const onVisibilityChange = () => {
      isTabHidden = document.hidden
      if (!isTabHidden && rafId === null) {
        rafId = requestAnimationFrame(step)
      }
    }

    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)
    rafId = requestAnimationFrame(step)

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [prefersReducedMotion])

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle Holographic Grid */}
      <div className="clinical-grid-bg absolute inset-0 opacity-65" />

      {/* Atmospheric Cobalt & Clinical Teal Depth Glows */}
      <div className="absolute -top-48 -left-32 h-[540px] w-[540px] rounded-full bg-[#456BFF]/10 blur-[140px]" />
      <div className="absolute top-1/3 -right-40 h-[480px] w-[480px] rounded-full bg-[#36D6C0]/08 blur-[140px]" />
      <div className="absolute -bottom-52 left-1/4 h-[460px] w-[460px] rounded-full bg-[#7B9CFF]/07 blur-[140px]" />

      {/* Lightweight Ambient Neural Particles Canvas */}
      {!prefersReducedMotion && (
        <canvas ref={canvasRef} className="absolute inset-0 opacity-85" />
      )}
    </div>
  )
}
