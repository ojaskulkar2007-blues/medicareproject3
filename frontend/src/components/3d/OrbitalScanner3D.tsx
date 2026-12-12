import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'
import { createClinicalStudioEnv } from '@/components/3d/StudioEnvironment'
import heroBiophotonicsImg from '@/assets/images/hero-biophotonics-core.webp'

interface OrbitalScanner3DProps {
  className?: string
  accentHex?: string
}

const FRESNEL_VERT = `
  varying vec3 vNormalDir;
  varying vec3 vViewDir;
  varying vec3 vPos;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vPos = position;
    vNormalDir = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`

const FRESNEL_FRAG = `
  uniform float uTime;
  uniform vec3 uColorPrimary;
  uniform vec3 uColorTeal;
  varying vec3 vNormalDir;
  varying vec3 vViewDir;
  varying vec3 vPos;
  void main() {
    float fresnel = pow(1.0 - max(dot(vNormalDir, vViewDir), 0.0), 2.4);
    float scanBand = smoothstep(0.065, 0.0, abs(sin(vPos.y * 5.2 - uTime * 2.2)));
    vec3 col = mix(uColorPrimary, uColorTeal, fresnel * 0.7 + scanBand * 0.5);
    float alpha = clamp(fresnel * 0.78 + scanBand * 0.25 + 0.06, 0.0, 0.94);
    gl_FragColor = vec4(col, alpha);
  }
`

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export function OrbitalScanner3D({ className = '', accentHex = '#7B9CFF' }: OrbitalScanner3DProps) {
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

    const w = Math.max(200, container.clientWidth || 300)
    const h = Math.max(200, container.clientHeight || 300)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h, false)
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.25

    const scene = new THREE.Scene()
    const studioEnv = createClinicalStudioEnv(renderer)
    scene.environment = studioEnv.envMap

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 50)
    camera.position.set(0, 0.22, 5.1)

    const disposables: Array<{ dispose: () => void }> = [studioEnv]
    const root = new THREE.Group()
    scene.add(root)

    // Lighting
    const ambient = new THREE.AmbientLight('#9BA9BD', 0.45)
    const keyLight = new THREE.DirectionalLight(accentHex, 1.8)
    keyLight.position.set(4, 4, 5)
    const tealLight = new THREE.PointLight('#36D6C0', 2.4, 14)
    tealLight.position.set(-2.5, -1.5, 3)
    scene.add(ambient, keyLight, tealLight)

    // Translucent Smoked Obsidian Glass Shell (MeshPhysicalMaterial)
    const glassShellGeo = new THREE.SphereGeometry(0.84, 40, 40)
    const glassShellMat = new THREE.MeshPhysicalMaterial({
      color: '#101722',
      emissive: '#0B172A',
      emissiveIntensity: 0.45,
      transmission: 0.72,
      roughness: 0.1,
      metalness: 0.05,
      ior: 1.48,
      thickness: 1.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.6,
      transparent: true,
      opacity: 0.9,
    })
    const glassShell = new THREE.Mesh(glassShellGeo, glassShellMat)
    root.add(glassShell)
    disposables.push(glassShellGeo, glassShellMat)

    // Custom GLSL Fresnel + scanning beam outer membrane
    const shellGeo = new THREE.SphereGeometry(1.02, 40, 40)
    const shellUniforms = {
      uTime: { value: 0 },
      uColorPrimary: { value: new THREE.Color(accentHex) },
      uColorTeal: { value: new THREE.Color('#36D6C0') },
    }
    const shellMat = new THREE.ShaderMaterial({
      uniforms: shellUniforms,
      vertexShader: FRESNEL_VERT,
      fragmentShader: FRESNEL_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const shellMesh = new THREE.Mesh(shellGeo, shellMat)
    root.add(shellMesh)
    disposables.push(shellGeo, shellMat)

    // Inner Glowing Nucleus Cluster
    const nucleusGeo = new THREE.SphereGeometry(0.24, 24, 24)
    const nucleusMat = new THREE.MeshStandardMaterial({
      color: '#36D6C0',
      emissive: '#36D6C0',
      emissiveIntensity: 1.2,
      roughness: 0.2,
    })
    const nucleus = new THREE.Mesh(nucleusGeo, nucleusMat)
    root.add(nucleus)
    disposables.push(nucleusGeo, nucleusMat)

    // Metallic Gimbal Orbital Rings + Luminous Traveling Beacon Nodes
    const ring1Geo = new THREE.TorusGeometry(1.42, 0.017, 16, 112)
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 0.45,
      metalness: 0.85,
      roughness: 0.18,
    })
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat)
    ring1.rotation.set(Math.PI * 0.35, 0.2, 0)

    const ring2Geo = new THREE.TorusGeometry(1.68, 0.013, 16, 112)
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: '#36D6C0',
      emissive: '#36D6C0',
      emissiveIntensity: 0.4,
      metalness: 0.85,
      roughness: 0.18,
    })
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat)
    ring2.rotation.set(-Math.PI * 0.28, -0.4, 0.3)

    const beaconGeo = new THREE.SphereGeometry(0.05, 12, 12)
    const beaconMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' })
    const beacon1 = new THREE.Mesh(beaconGeo, beaconMat)
    const beacon2 = new THREE.Mesh(beaconGeo, beaconMat)
    ring1.add(beacon1)
    ring2.add(beacon2)
    beacon1.position.set(1.42, 0, 0)
    beacon2.position.set(-1.68, 0, 0)

    root.add(ring1, ring2)
    disposables.push(ring1Geo, ring1Mat, ring2Geo, ring2Mat, beaconGeo, beaconMat)

    let visible = true
    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              visible = entries.some((entry) => entry.isIntersecting)
            },
            { threshold: 0.05 },
          )
        : null
    observer?.observe(container)

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            const nw = Math.max(160, container.clientWidth)
            const nh = Math.max(160, container.clientHeight)
            camera.aspect = nw / nh
            camera.updateProjectionMatrix()
            renderer.setSize(nw, nh, false)
          })
        : null
    resizeObserver?.observe(container)

    let rafId: number | null = null
    let disposed = false
    const start = performance.now()

    const tick = (now: number) => {
      rafId = null
      if (disposed) return

      const t = prefersReducedMotion ? 0 : Math.max(0, (now - start) * 0.001)
      if (visible && !document.hidden) {
        shellUniforms.uTime.value = t
        nucleus.scale.setScalar(1 + Math.sin(t * 2.4) * 0.07)
        ring1.rotation.z = t * 0.42
        ring2.rotation.z = -t * 0.31
        root.rotation.y = Math.sin(t * 0.3) * 0.24
        renderer.render(scene, camera)
      }
      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(tick)
      }
    }

    renderer.render(scene, camera)
    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(tick)
    }

    return () => {
      disposed = true
      if (rafId !== null) cancelAnimationFrame(rafId)
      observer?.disconnect()
      resizeObserver?.disconnect()
      for (const item of disposables) item.dispose()
      renderer.dispose()
    }
  }, [accentHex, prefersReducedMotion, webglUnsupported])

  return (
    <div ref={containerRef} className={`relative h-full w-full overflow-hidden ${className}`}>
      <img
        src={heroBiophotonicsImg}
        alt=""
        aria-hidden="true"
        className="masked-biophotonic pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-screen"
      />
      {webglUnsupported ? (
        <div
          className="relative z-10 flex h-full w-full items-center justify-center p-4"
          aria-label="Static orbital medical scanner visual"
        >
          <img
            src={heroBiophotonicsImg}
            alt="Biophotonic clinical intelligence core"
            className="masked-biophotonic h-full w-full object-contain opacity-90"
          />
        </div>
      ) : (
        <canvas ref={canvasRef} className="relative z-10 block h-full w-full" aria-hidden="true" />
      )}
    </div>
  )
}
