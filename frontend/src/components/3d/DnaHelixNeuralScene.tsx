import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'
import { createClinicalStudioEnv } from '@/components/3d/StudioEnvironment'
import cellularMicroImg from '@/assets/images/category-cellular-micro.webp'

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
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2

    const scene = new THREE.Scene()
    const studioEnv = createClinicalStudioEnv(renderer)
    scene.environment = studioEnv.envMap

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 60)
    camera.position.set(0, 0, compact ? 6.4 : 5.7)

    const disposables: Array<{ dispose: () => void }> = [studioEnv]

    // Studio Lighting Rig
    const ambient = new THREE.AmbientLight('#9BA9BD', 0.45)
    const keyLight = new THREE.DirectionalLight('#7B9CFF', 1.8)
    keyLight.position.set(4, 5, 5)
    const tealLight = new THREE.PointLight('#36D6C0', 2.8, 16)
    tealLight.position.set(-3, -2, 3.8)
    const rimLight = new THREE.PointLight('#456BFF', 2.2, 16)
    rimLight.position.set(3.5, 2.5, -2.5)
    scene.add(ambient, keyLight, tealLight, rimLight)

    const helixGroup = new THREE.Group()
    helixGroup.rotation.z = 0.24
    scene.add(helixGroup)

    // Physically based translucent borosilicate nodes + glowing base-pair conduits
    const strandCount = compact ? 18 : 26
    const heightSpan = compact ? 4.2 : 5.2
    const helixRadius = 0.96

    const nodeGeo = new THREE.SphereGeometry(0.088, 20, 20)
    const haloGeo = new THREE.SphereGeometry(0.14, 16, 16)
    const rungGeo = new THREE.CylinderGeometry(0.017, 0.017, 1, 10)
    disposables.push(nodeGeo, haloGeo, rungGeo)

    const strandAMat = new THREE.MeshPhysicalMaterial({
      color: '#7B9CFF',
      emissive: '#456BFF',
      emissiveIntensity: 0.75,
      roughness: 0.12,
      metalness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.5,
    })
    const strandBMat = new THREE.MeshPhysicalMaterial({
      color: '#36D6C0',
      emissive: '#21A89A',
      emissiveIntensity: 0.72,
      roughness: 0.12,
      metalness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.5,
    })
    const glassHaloMat = new THREE.MeshPhysicalMaterial({
      color: '#B8C9E8',
      transmission: 0.75,
      opacity: 0.42,
      transparent: true,
      roughness: 0.08,
      ior: 1.48,
      thickness: 0.4,
      depthWrite: false,
    })
    const rungMat = new THREE.MeshStandardMaterial({
      color: '#9BA9BD',
      emissive: '#456BFF',
      emissiveIntensity: 0.22,
      metalness: 0.7,
      roughness: 0.25,
      transparent: true,
      opacity: 0.55,
    })
    disposables.push(strandAMat, strandBMat, glassHaloMat, rungMat)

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

      if (i % 3 === 0) {
        const halo = new THREE.Mesh(haloGeo, glassHaloMat)
        halo.position.copy(pA)
        helixGroup.add(halo)
      }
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

    const curveA = new THREE.CatmullRomCurve3(curvePointsA)
    const curveB = new THREE.CatmullRomCurve3(curvePointsB)

    const tubeAGeo = new THREE.TubeGeometry(curveA, 56, 0.028, 10, false)
    const tubeBGeo = new THREE.TubeGeometry(curveB, 56, 0.028, 10, false)
    const tubeGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#7B9CFF',
      emissive: '#36D6C0',
      emissiveIntensity: 0.25,
      roughness: 0.14,
      metalness: 0.25,
      clearcoat: 1,
      transparent: true,
      opacity: 0.65,
    })
    helixGroup.add(new THREE.Mesh(tubeAGeo, tubeGlassMat), new THREE.Mesh(tubeBGeo, tubeGlassMat))
    disposables.push(tubeAGeo, tubeBGeo, tubeGlassMat)

    // Luminous Signal Pulses streaming smoothly up both DNA strands
    const pulseGeo = new THREE.SphereGeometry(0.058, 12, 12)
    const pulseMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' })
    const pulsesA = Array.from({ length: 4 }, (_, idx) => {
      const m = new THREE.Mesh(pulseGeo, pulseMat)
      helixGroup.add(m)
      return { mesh: m, offset: idx / 4 }
    })
    const pulsesB = Array.from({ length: 4 }, (_, idx) => {
      const m = new THREE.Mesh(pulseGeo, pulseMat)
      helixGroup.add(m)
      return { mesh: m, offset: idx / 4 + 0.12 }
    })
    disposables.push(pulseGeo, pulseMat)

    // Metallic Orbital Diagnostic Rings
    const ringGeo = new THREE.TorusGeometry(2.1, 0.015, 16, 112)
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#36D6C0',
      emissive: '#36D6C0',
      emissiveIntensity: 0.45,
      metalness: 0.85,
      roughness: 0.18,
      transparent: true,
      opacity: 0.5,
    })
    const orbitRing = new THREE.Mesh(ringGeo, ringMat)
    orbitRing.rotation.x = Math.PI * 0.38
    scene.add(orbitRing)
    disposables.push(ringGeo, ringMat)

    let pointerX = 0
    let pointerY = 0
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.5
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

      const t = prefersReducedMotion ? 0 : Math.max(0, (now - start) * 0.001)
      if (visible && !document.hidden) {
        helixGroup.rotation.y = t * 0.36 + pointerX
        helixGroup.rotation.x = Math.sin(t * 0.45) * 0.08 + pointerY
        orbitRing.rotation.z = t * 0.18

        for (const p of pulsesA) {
          const u = Math.min(0.9999, Math.max(0.0001, ((t * 0.28 + p.offset) % 1 + 1) % 1))
          p.mesh.position.copy(curveA.getPointAt(u))
        }
        for (const p of pulsesB) {
          const rawU = 1 - (((t * 0.28 + p.offset) % 1 + 1) % 1)
          const u = Math.min(0.9999, Math.max(0.0001, rawU))
          p.mesh.position.copy(curveB.getPointAt(u))
        }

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
    <div ref={containerRef} className={`relative h-full w-full overflow-hidden ${className}`}>
      {/* Layered Nano Banana cellular render providing rich organic biophotonic depth */}
      <img
        src={cellularMicroImg}
        alt=""
        aria-hidden="true"
        className="masked-biophotonic pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-screen"
      />
      {webglUnsupported ? (
        <div
          className="relative z-10 flex h-full w-full items-center justify-center"
          aria-label="Static molecular cellular intelligence visualization"
        >
          <img
            src={cellularMicroImg}
            alt="Molecular cellular research visualization"
            className="masked-biophotonic h-4/5 w-4/5 object-contain opacity-90"
          />
        </div>
      ) : (
        <canvas ref={canvasRef} className="relative z-10 block h-full w-full" aria-hidden="true" />
      )}
    </div>
  )
}
