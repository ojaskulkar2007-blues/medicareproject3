import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'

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
    float fresnel = pow(1.0 - max(dot(vNormalDir, vViewDir), 0.0), 2.6);
    float scanBand = smoothstep(0.06, 0.0, abs(sin(vPos.y * 5.0 - uTime * 2.2)));
    vec3 col = mix(uColorPrimary, uColorTeal, fresnel * 0.7 + scanBand * 0.45);
    float alpha = clamp(fresnel * 0.72 + scanBand * 0.22 + 0.08, 0.0, 0.92);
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

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 50)
    camera.position.set(0, 0.25, 5.2)

    const disposables: Array<{ dispose: () => void }> = []
    const root = new THREE.Group()
    scene.add(root)

    // Custom GLSL Fresnel + scanning beam sphere
    const shellGeo = new THREE.SphereGeometry(0.95, 36, 36)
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

    // Wireframe inner neural icosahedron
    const latticeGeo = new THREE.IcosahedronGeometry(0.62, 1)
    const latticeMat = new THREE.MeshBasicMaterial({
      color: '#36D6C0',
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    })
    const latticeMesh = new THREE.Mesh(latticeGeo, latticeMat)
    root.add(latticeMesh)
    disposables.push(latticeGeo, latticeMat)

    // Precision orbital gimbal rings
    const ring1Geo = new THREE.TorusGeometry(1.42, 0.014, 12, 96)
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.55,
    })
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat)
    ring1.rotation.set(Math.PI * 0.35, 0.2, 0)

    const ring2Geo = new THREE.TorusGeometry(1.66, 0.011, 12, 96)
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: '#36D6C0',
      transparent: true,
      opacity: 0.42,
    })
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat)
    ring2.rotation.set(-Math.PI * 0.28, -0.4, 0.3)

    root.add(ring1, ring2)
    disposables.push(ring1Geo, ring1Mat, ring2Geo, ring2Mat)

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

      const t = prefersReducedMotion ? 0 : (now - start) * 0.001
      if (visible && !document.hidden) {
        shellUniforms.uTime.value = t
        latticeMesh.rotation.y = t * 0.45
        latticeMesh.rotation.x = t * 0.2
        ring1.rotation.z = t * 0.35
        ring2.rotation.z = -t * 0.28
        root.rotation.y = Math.sin(t * 0.3) * 0.22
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
    <div ref={containerRef} className={`relative h-full w-full ${className}`}>
      {webglUnsupported ? (
        <div
          className="flex h-full w-full items-center justify-center"
          aria-label="Static orbital medical scanner visual"
        >
          <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-[#7B9CFF]/35 bg-[#101722]/70 shadow-[0_0_40px_rgba(69,107,255,0.22)]">
            <div className="h-24 w-24 rounded-full border border-dashed border-[#36D6C0]/45" />
            <div className="absolute h-6 w-6 rounded-full bg-[#36D6C0]/80 shadow-[0_0_18px_#36D6C0]" />
          </div>
        </div>
      ) : (
        <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
      )}
    </div>
  )
}
