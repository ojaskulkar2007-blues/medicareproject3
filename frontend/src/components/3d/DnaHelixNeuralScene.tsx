import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'

interface DnaHelixNeuralSceneProps {
  className?: string
  compact?: boolean
}

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

function StaticHelixFallback() {
  return (
    <div
      className="pointer-events-none relative flex h-full w-full items-center justify-center overflow-hidden"
      aria-label="Static DNA molecular helix fallback visualization"
    >
      <div className="relative flex h-64 w-64 items-center justify-center">
        <div className="absolute inset-0 rounded-full border border-[#7B9CFF]/25" />
        <div className="absolute inset-6 rounded-full border border-dashed border-[#36D6C0]/30" />
        <svg viewBox="0 0 120 180" className="h-52 w-36 opacity-85" fill="none" aria-hidden="true">
          <path
            d="M30 15C90 45 90 75 30 105C-10 125 90 150 90 170"
            stroke="#7B9CFF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M90 15C30 45 30 75 90 105C130 125 30 150 30 170"
            stroke="#36D6C0"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {[32, 60, 88, 118, 146].map((y) => (
            <line key={y} x1="34" y1={y} x2="86" y2={y} stroke="#9BA9BD" strokeOpacity="0.45" strokeWidth="1.6" />
          ))}
        </svg>
      </div>
    </div>
  )
}

export function DnaHelixNeuralScene({ className = '', compact = false }: DnaHelixNeuralSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const prefersReducedMotion = Boolean(useReducedMotion())
  const [webglUnsupported] = useState(() => !hasWebGL())

  useEffect(() => {
    if (webglUnsupported) return
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    const w = Math.max(240, container.clientWidth || 480)
    const h = Math.max(240, container.clientHeight || 480)
    const isMobile = w < 640

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2))
    renderer.setSize(w, h, false)
    renderer.setClearColor(0x000000, 0)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 60)
    camera.position.set(0, 0, compact ? 6.6 : 6.0)

    const disposables: Array<{ dispose: () => void }> = []

    // Lighting
    const ambient = new THREE.AmbientLight('#9BA9BD', 0.6)
    const keyLight = new THREE.DirectionalLight('#7B9CFF', 1.65)
    keyLight.position.set(4, 5, 5)
    const tealLight = new THREE.PointLight('#36D6C0', 2.4, 15)
    tealLight.position.set(-3, -2, 3.5)
    const blueGlowLight = new THREE.PointLight('#456BFF', 2.0, 15)
    blueGlowLight.position.set(3, 2, -2)
    scene.add(ambient, keyLight, tealLight, blueGlowLight)

    const helixGroup = new THREE.Group()
    helixGroup.rotation.z = 0.24
    scene.add(helixGroup)

    // DNA double helix spheres + base pair bridges
    const strandCount = compact ? 18 : 26
    const heightSpan = compact ? 4.2 : 5.2
    const helixRadius = 0.95

    const nodeGeo = new THREE.SphereGeometry(0.082, 16, 16)
    const rungGeo = new THREE.CylinderGeometry(0.018, 0.018, 1, 8)
    disposables.push(nodeGeo, rungGeo)

    const strandAMat = new THREE.MeshStandardMaterial({
      color: '#7B9CFF',
      emissive: '#456BFF',
      emissiveIntensity: 0.6,
      roughness: 0.2,
      metalness: 0.3,
    })
    const strandBMat = new THREE.MeshStandardMaterial({
      color: '#36D6C0',
      emissive: '#21A89A',
      emissiveIntensity: 0.55,
      roughness: 0.2,
      metalness: 0.3,
    })
    const rungMat = new THREE.MeshBasicMaterial({
      color: '#9BA9BD',
      transparent: true,
      opacity: 0.34,
    })
    disposables.push(strandAMat, strandBMat, rungMat)

    const curvePointsA: THREE.Vector3[] = []
    const curvePointsB: THREE.Vector3[] = []

    for (let i = 0; i < strandCount; i++) {
      const t = i / (strandCount - 1)
      const angle = t * Math.PI * 3.6
      const y = (t - 0.5) * heightSpan

      const pA = new THREE.Vector3(Math.cos(angle) * helixRadius, y, Math.sin(angle) * helixRadius)
      const pB = new THREE.Vector3(
        Math.cos(angle + Math.PI) * helixRadius,
        y,
        Math.sin(angle + Math.PI) * helixRadius,
      )
      curvePointsA.push(pA)
      curvePointsB.push(pB)

      const nodeA = new THREE.Mesh(nodeGeo, strandAMat)
      nodeA.position.copy(pA)
      const nodeB = new THREE.Mesh(nodeGeo, strandBMat)
      nodeB.position.copy(pB)
      helixGroup.add(nodeA, nodeB)

      if (i % 2 === 0) {
        const midpoint = pA.clone().add(pB).multiplyScalar(0.5)
        const dist = pA.distanceTo(pB)
        const rung = new THREE.Mesh(rungGeo, rungMat)
        rung.position.copy(midpoint)
        rung.scale.set(1, dist, 1)
        rung.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          pB.clone().sub(pA).normalize(),
        )
        helixGroup.add(rung)
      }
    }

    const tubeAGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePointsA), 48, 0.024, 8, false)
    const tubeBGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePointsB), 48, 0.024, 8, false)
    const tubeMat = new THREE.MeshBasicMaterial({
      color: '#7B9CFF',
      transparent: true,
      opacity: 0.42,
    })
    helixGroup.add(new THREE.Mesh(tubeAGeo, tubeMat), new THREE.Mesh(tubeBGeo, tubeMat))
    disposables.push(tubeAGeo, tubeBGeo, tubeMat)

    // Outer diagnostic ring
    const ringGeo = new THREE.TorusGeometry(2.15, 0.012, 12, 96)
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#36D6C0',
      transparent: true,
      opacity: 0.25,
    })
    const orbitRing = new THREE.Mesh(ringGeo, ringMat)
    orbitRing.rotation.x = Math.PI * 0.38
    scene.add(orbitRing)
    disposables.push(ringGeo, ringMat)

    // Floating clinical data particles
    const particleCount = isMobile ? 45 : 85
    const pPositions = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      const seed = (i * 1103515245 + 12345) % 2147483647
      pPositions[i * 3] = ((seed % 1000) / 1000 - 0.5) * 6.5
      pPositions[i * 3 + 1] = (((seed * 3) % 1000) / 1000 - 0.5) * 6.0
      pPositions[i * 3 + 2] = (((seed * 7) % 1000) / 1000 - 0.5) * 4.5
    }
    const pGeo = new THREE.BufferGeometry()
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3))
    const pMat = new THREE.PointsMaterial({
      color: '#7B9CFF',
      size: 0.045,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const particles = new THREE.Points(pGeo, pMat)
    scene.add(particles)
    disposables.push(pGeo, pMat)

    let pointerX = 0
    let pointerY = 0
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.45
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.35
    }
    container.addEventListener('pointermove', onPointerMove, { passive: true })

    let visible = true
    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              visible = entries.some((entry) => entry.isIntersecting)
            },
            { threshold: 0.02 },
          )
        : null
    observer?.observe(container)

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            const nw = Math.max(200, container.clientWidth)
            const nh = Math.max(200, container.clientHeight)
            camera.aspect = nw / nh
            camera.updateProjectionMatrix()
            renderer.setSize(nw, nh, false)
          })
        : null
    resizeObserver?.observe(container)

    let rafId: number | null = null
    let disposed = false
    const start = performance.now()

    const renderFrame = (now: number) => {
      rafId = null
      if (disposed) return

      const t = prefersReducedMotion ? 0 : (now - start) * 0.001
      if (visible && !document.hidden) {
        helixGroup.rotation.y = t * 0.38 + pointerX
        helixGroup.rotation.x = Math.sin(t * 0.45) * 0.08 + pointerY
        orbitRing.rotation.z = t * 0.16
        particles.rotation.y = -t * 0.05
        renderer.render(scene, camera)
      }
      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(renderFrame)
      }
    }

    renderer.render(scene, camera)
    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(renderFrame)
    }

    return () => {
      disposed = true
      if (rafId !== null) cancelAnimationFrame(rafId)
      container.removeEventListener('pointermove', onPointerMove)
      observer?.disconnect()
      resizeObserver?.disconnect()
      for (const item of disposables) item.dispose()
      renderer.dispose()
    }
  }, [compact, prefersReducedMotion, webglUnsupported])

  return (
    <div ref={containerRef} className={`relative h-full w-full ${className}`}>
      {webglUnsupported ? (
        <StaticHelixFallback />
      ) : (
        <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
      )}
    </div>
  )
}
