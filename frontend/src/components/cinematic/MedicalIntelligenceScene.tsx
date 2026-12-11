import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import * as THREE from 'three'

interface MedicalIntelligenceSceneProps {
  progressRef: MutableRefObject<number>
  isHeroVisible: boolean
  reducedMotion: boolean
  onProgress: (pct: number) => void
  onReady: () => void
}

function createGlowParticleTexture(): THREE.CanvasTexture {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
    grad.addColorStop(0.25, 'rgba(184, 201, 232, 0.85)')
    grad.addColorStop(0.6, 'rgba(53, 198, 176, 0.28)')
    grad.addColorStop(1, 'rgba(5, 7, 11, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function fibonacciSpherePoints(count: number, radius: number): THREE.Vector3[] {
  const pts: THREE.Vector3[] = []
  const goldenAngle = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / Math.max(1, count - 1)) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = goldenAngle * i
    pts.push(new THREE.Vector3(Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius))
  }
  return pts
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

const CORE_PULSE_VERT = `
  varying vec3 vNormalDir;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vLocalPos = position;
    vNormalDir = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const CORE_PULSE_FRAG = `
  uniform float uTime;
  uniform float uPulse;
  uniform vec3 uPrimary;
  uniform vec3 uTeal;
  varying vec3 vNormalDir;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  void main() {
    float fresnel = pow(1.0 - max(dot(vNormalDir, vViewDir), 0.0), 2.5);
    float band = smoothstep(0.09, 0.0, abs(sin(vLocalPos.y * 4.2 - uTime * 1.9)));
    vec3 col = mix(uPrimary, uTeal, fresnel * 0.65 + band * 0.4);
    float alpha = clamp((fresnel * 0.52 + band * 0.24) * uPulse, 0.0, 0.78);
    gl_FragColor = vec4(col, alpha);
  }
`

function StaticFallbackCore() {
  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      aria-label="Static medical intelligence core visual fallback"
    >
      <div className="relative flex h-72 w-72 items-center justify-center sm:h-96 sm:w-96">
        <div className="absolute inset-0 rounded-full border border-[#6D8CFF]/30" />
        <div className="absolute inset-6 rounded-full border border-dashed border-[#35C6B0]/35" />
        <div className="absolute inset-14 rounded-full border border-[#B8C9E8]/20 bg-[#0B1220]/70 shadow-[0_0_90px_rgba(109,140,255,0.28)]" />
        <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-[#35C6B0]/50 bg-[#18243A]/85 shadow-[0_0_48px_rgba(53,198,176,0.35)]">
          <svg viewBox="0 0 40 40" className="h-10 w-10" fill="none" aria-hidden="true">
            <path d="M20 9V31M9 20H31" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="20" cy="20" r="4" fill="#35C6B0" />
          </svg>
        </div>
      </div>
    </div>
  )
}

function hasWebGLSupport(): boolean {
  try {
    const testCanvas = document.createElement('canvas')
    return Boolean(
      testCanvas.getContext('webgl2') || testCanvas.getContext('webgl'),
    )
  } catch {
    return false
  }
}

export function MedicalIntelligenceScene({
  progressRef,
  isHeroVisible,
  reducedMotion,
  onProgress,
  onReady,
}: MedicalIntelligenceSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const visibleRef = useRef(isHeroVisible)
  const reducedMotionRef = useRef(reducedMotion)
  const [webglUnsupported] = useState(() => !hasWebGLSupport())

  useEffect(() => {
    visibleRef.current = isHeroVisible
  }, [isHeroVisible])

  useEffect(() => {
    reducedMotionRef.current = reducedMotion
  }, [reducedMotion])

  useEffect(() => {
    if (webglUnsupported) {
      onProgress(100)
      onReady()
      return
    }
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    onProgress(20)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })
    } catch {
      onProgress(100)
      onReady()
      return
    }

    const initialWidth = Math.max(320, container.clientWidth || window.innerWidth)
    const initialHeight = Math.max(320, container.clientHeight || window.innerHeight)
    const isMobileInit = initialWidth < 768

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileInit ? 1.5 : 2))
    renderer.setSize(initialWidth, initialHeight, false)
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15

    onProgress(45)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, initialWidth / initialHeight, 0.1, 100)
    camera.position.set(0, 0, 7.6)

    // Lighting rig: controlled cobalt & clinical teal illumination
    const ambientLight = new THREE.AmbientLight('#B8C9E8', 0.48)
    scene.add(ambientLight)

    const cobaltKey = new THREE.DirectionalLight('#6D8CFF', 1.4)
    cobaltKey.position.set(5, 4, 6)
    scene.add(cobaltKey)

    const tealCoreLight = new THREE.PointLight('#35C6B0', 2.2, 18)
    tealCoreLight.position.set(-2.5, -1.5, 3.2)
    scene.add(tealCoreLight)

    const iceRimLight = new THREE.PointLight('#B8C9E8', 1.1, 20)
    iceRimLight.position.set(3.5, 3, -3.5)
    scene.add(iceRimLight)

    const rootGroup = new THREE.Group()
    scene.add(rootGroup)

    // Track disposable resources for strict cleanup
    const disposables: Array<{ dispose: () => void }> = []

    // 1. Central Medical Intelligence Sphere & Geodesic Shell (luminous layered core)
    const nucleusGeo = new THREE.SphereGeometry(0.24, 32, 32)
    const nucleusMat = new THREE.MeshStandardMaterial({
      color: '#35C6B0',
      emissive: '#21A89A',
      emissiveIntensity: 0.52,
      roughness: 0.2,
      metalness: 0.2,
      transparent: true,
      opacity: 0.85,
    })
    const nucleusMesh = new THREE.Mesh(nucleusGeo, nucleusMat)
    rootGroup.add(nucleusMesh)
    disposables.push(nucleusGeo, nucleusMat)

    const innerCageGeo = new THREE.IcosahedronGeometry(0.58, 1)
    const innerCageMat = new THREE.MeshBasicMaterial({
      color: '#B8C9E8',
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    })
    const innerCageMesh = new THREE.Mesh(innerCageGeo, innerCageMat)
    rootGroup.add(innerCageMesh)
    disposables.push(innerCageGeo, innerCageMat)

    const coreGlowTex = createGlowParticleTexture()
    const coreGlowMat = new THREE.SpriteMaterial({
      map: coreGlowTex,
      color: '#35C6B0',
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const coreGlowSprite = new THREE.Sprite(coreGlowMat)
    coreGlowSprite.scale.set(1.9, 1.9, 1)
    rootGroup.add(coreGlowSprite)
    disposables.push(coreGlowTex, coreGlowMat)

    const coreShellGeo = new THREE.IcosahedronGeometry(1.06, 3)
    const coreShellMat = new THREE.MeshPhysicalMaterial({
      color: '#7B9CFF',
      emissive: '#101722',
      emissiveIntensity: 0.5,
      roughness: 0.16,
      metalness: 0.12,
      transparent: true,
      opacity: 0.24,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
      depthWrite: false,
    })
    const coreShellMesh = new THREE.Mesh(coreShellGeo, coreShellMat)
    rootGroup.add(coreShellMesh)
    disposables.push(coreShellGeo, coreShellMat)

    // Custom GLSL Fresnel + scanning energy pulse aura
    const holoFieldGeo = new THREE.SphereGeometry(1.36, 40, 40)
    const holoFieldUniforms = {
      uTime: { value: 0 },
      uPulse: { value: 0.65 },
      uPrimary: { value: new THREE.Color('#7B9CFF') },
      uTeal: { value: new THREE.Color('#36D6C0') },
    }
    const holoFieldMat = new THREE.ShaderMaterial({
      uniforms: holoFieldUniforms,
      vertexShader: CORE_PULSE_VERT,
      fragmentShader: CORE_PULSE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const holoFieldMesh = new THREE.Mesh(holoFieldGeo, holoFieldMat)
    rootGroup.add(holoFieldMesh)
    disposables.push(holoFieldGeo, holoFieldMat)

    const latticeGeo = new THREE.IcosahedronGeometry(1.22, 1)
    const latticeMat = new THREE.MeshBasicMaterial({
      color: '#35C6B0',
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    })
    const latticeMesh = new THREE.Mesh(latticeGeo, latticeMat)
    rootGroup.add(latticeMesh)
    disposables.push(latticeGeo, latticeMat)

    // 2. Deconstructed -> Assembling Concentric Orbital Rings
    const ringSpecs: Array<{
      radius: number
      tube: number
      color: string
      rot: [number, number, number]
      offset: THREE.Vector3
    }> = [
      { radius: 1.56, tube: 0.015, color: '#35C6B0', rot: [0.35, 0.2, 0.0], offset: new THREE.Vector3(-0.7, 0.5, 1.3) },
      { radius: 1.88, tube: 0.018, color: '#6D8CFF', rot: [1.1, -0.4, 0.2], offset: new THREE.Vector3(0.85, -0.35, 1.7) },
      { radius: 2.22, tube: 0.013, color: '#B8C9E8', rot: [-0.65, 0.75, 0.4], offset: new THREE.Vector3(-0.95, -0.6, -1.2) },
      { radius: 2.58, tube: 0.016, color: '#6D8CFF', rot: [0.22, -0.95, -0.35], offset: new THREE.Vector3(1.1, 0.7, -1.4) },
      { radius: 2.95, tube: 0.011, color: '#35C6B0', rot: [-1.25, 0.25, 0.65], offset: new THREE.Vector3(0.0, 0.95, 1.9) },
    ]

    const rings: Array<{
      mesh: THREE.Mesh
      material: THREE.MeshStandardMaterial
      baseRot: [number, number, number]
      startOffset: THREE.Vector3
    }> = []

    for (const spec of ringSpecs) {
      const geo = new THREE.TorusGeometry(spec.radius, spec.tube, 16, 120)
      const mat = new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.38,
        roughness: 0.25,
        metalness: 0.65,
        transparent: true,
        opacity: 0.78,
      })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.rotation.set(...spec.rot)
      rootGroup.add(mesh)
      disposables.push(geo, mat)
      rings.push({
        mesh,
        material: mat,
        baseRot: spec.rot as [number, number, number],
        startOffset: spec.offset,
      })
    }

    onProgress(70)

    // 3. Layered Geometric Clinical Fragments (deconstructed outer shields)
    const fragGeo = new THREE.OctahedronGeometry(0.16, 0)
    const fragMat = new THREE.MeshStandardMaterial({
      color: '#B8C9E8',
      emissive: '#6D8CFF',
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.75,
      roughness: 0.2,
      metalness: 0.5,
    })
    disposables.push(fragGeo, fragMat)

    const fragmentOffsets = [
      new THREE.Vector3(1.8, 1.2, 0.6),
      new THREE.Vector3(-1.9, 1.0, -0.5),
      new THREE.Vector3(1.5, -1.3, -0.8),
      new THREE.Vector3(-1.6, -1.1, 0.9),
      new THREE.Vector3(0.2, 2.0, -0.7),
      new THREE.Vector3(-0.3, -2.0, 0.7),
    ]
    const fragments = fragmentOffsets.map((offset) => {
      const mesh = new THREE.Mesh(fragGeo, fragMat)
      rootGroup.add(mesh)
      return { mesh, offset }
    })

    // 4. Neural Nodes + Interconnected Pathways
    const nodeCount = isMobileInit ? 22 : 34
    const nodeRadius = 1.48
    const nodePositions = fibonacciSpherePoints(nodeCount, nodeRadius)
    const nodeGeo = new THREE.SphereGeometry(0.036, 12, 12)
    const nodeMat = new THREE.MeshBasicMaterial({
      color: '#35C6B0',
      transparent: true,
      opacity: 0.85,
    })
    const nodeInstanced = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount)
    rootGroup.add(nodeInstanced)
    disposables.push(nodeGeo, nodeMat)

    const dummy = new THREE.Object3D()
    const edgeVertices: number[] = []
    for (let i = 0; i < nodePositions.length; i++) {
      for (let j = i + 1; j < nodePositions.length; j++) {
        if (nodePositions[i].distanceTo(nodePositions[j]) < 1.28) {
          edgeVertices.push(
            nodePositions[i].x,
            nodePositions[i].y,
            nodePositions[i].z,
            nodePositions[j].x,
            nodePositions[j].y,
            nodePositions[j].z,
          )
        }
      }
      // Subtle radial neural link to inner core
      if (i % 2 === 0) {
        edgeVertices.push(0, 0, 0, nodePositions[i].x, nodePositions[i].y, nodePositions[i].z)
      }
    }

    const lineGeo = new THREE.BufferGeometry()
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgeVertices, 3))
    const lineMat = new THREE.LineBasicMaterial({
      color: '#6D8CFF',
      transparent: true,
      opacity: 0.2,
    })
    const neuralLines = new THREE.LineSegments(lineGeo, lineMat)
    rootGroup.add(neuralLines)
    disposables.push(lineGeo, lineMat)

    // 5. Clinical Data Particle Field (circular soft sprites)
    const particleCount = isMobileInit ? 130 : 280
    const particleBasePos = new Float32Array(particleCount * 3)
    const particleCurrentPos = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      const r = 2.0 + Math.random() * 4.2
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const x = r * Math.sin(phi) * Math.cos(theta)
      const y = r * Math.sin(phi) * Math.sin(theta)
      const z = r * Math.cos(phi)
      particleBasePos[i * 3] = x
      particleBasePos[i * 3 + 1] = y
      particleBasePos[i * 3 + 2] = z
      particleCurrentPos[i * 3] = x
      particleCurrentPos[i * 3 + 1] = y
      particleCurrentPos[i * 3 + 2] = z
    }
    const particleGeo = new THREE.BufferGeometry()
    const particlePosAttr = new THREE.BufferAttribute(particleCurrentPos, 3)
    particleGeo.setAttribute('position', particlePosAttr)
    const particleTexture = createGlowParticleTexture()
    const particleMat = new THREE.PointsMaterial({
      map: particleTexture,
      color: '#B8C9E8',
      size: isMobileInit ? 0.08 : 0.075,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const particleSystem = new THREE.Points(particleGeo, particleMat)
    rootGroup.add(particleSystem)
    disposables.push(particleGeo, particleMat, particleTexture)

    // 6. Subtle Macro Scanning Ring (prominent during Stage 3 Macro Detail)
    const scannerGeo = new THREE.RingGeometry(1.32, 1.37, 80)
    const scannerMat = new THREE.MeshBasicMaterial({
      color: '#35C6B0',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    })
    const scannerMesh = new THREE.Mesh(scannerGeo, scannerMat)
    scannerMesh.rotation.x = Math.PI / 2
    rootGroup.add(scannerMesh)
    disposables.push(scannerGeo, scannerMat)

    onProgress(92)

    let currentWidth = initialWidth
    let isTabVisible = document.visibilityState === 'visible'
    let rafId: number | null = null
    let disposed = false
    const startClock = performance.now()
    let readyNotified = false

    const renderFrame = (now: number) => {
      if (disposed) return
      const elapsed = reducedMotionRef.current ? 0 : (now - startClock) * 0.001
      const p = Math.max(0, Math.min(1, progressRef.current))
      const isMobile = currentWidth < 768

      // Phase weights mapped directly to Section 7 scroll choreography
      const deconstructSpread = 1 - smoothstep(0.18, 0.62, p) // 1 at Stage 1 -> 0 by Stage 2-3
      const assemblyProgress = smoothstep(0.22, 0.65, p)
      const macroFocus = smoothstep(0.58, 0.82, p) * (1 - smoothstep(0.86, 0.98, p))
      const finalSettle = smoothstep(0.86, 1.0, p)

      // Camera choreography: wide Stage 1 -> converging Stage 2 -> Macro Stage 3 -> centered Stage 4
      const targetCamZ =
        (isMobile ? 9.2 : 7.8) -
        assemblyProgress * (isMobile ? 1.6 : 1.5) -
        macroFocus * (isMobile ? 1.6 : 2.15) +
        finalSettle * (isMobile ? 1.1 : 1.15)

      // Place core cleanly away from editorial text: right on Stage 1-2, left on Stage 3, centered on Stage 4
      const targetGroupX = isMobile
        ? 0
        : (1 - smoothstep(0.55, 0.72, p)) * 1.45 - macroFocus * 1.45
      // On mobile, position 3D core cleanly in upper viewport above lower-half editorial copy
      const targetGroupY = isMobile ? 1.35 : 0

      camera.position.z += (targetCamZ - camera.position.z) * 0.12
      camera.position.x += (0 - camera.position.x) * 0.12
      camera.position.y += (0 - camera.position.y) * 0.12
      camera.lookAt(0, 0, 0)

      rootGroup.position.x += (targetGroupX - rootGroup.position.x) * 0.12
      rootGroup.position.y += (targetGroupY - rootGroup.position.y) * 0.12

      // Responsive core scaling
      const baseScale = isMobile ? 0.62 : 1.0
      rootGroup.scale.setScalar(baseScale)

      // Smooth group rotation driven continuously by scroll + subtle ambient drift
      rootGroup.rotation.y = p * Math.PI * 1.4 + elapsed * 0.12
      rootGroup.rotation.x = Math.sin(p * Math.PI) * 0.24 + Math.sin(elapsed * 0.3) * 0.04

      // Central core & lattice evolution
      const corePulse = 1 + Math.sin(elapsed * 2.0) * 0.04 + macroFocus * 0.1
      nucleusMesh.scale.setScalar(corePulse)
      nucleusMat.emissiveIntensity = 0.45 + assemblyProgress * 0.38 + macroFocus * 0.28
      innerCageMesh.rotation.y = elapsed * 0.24 + p * 0.9
      coreGlowSprite.scale.setScalar(1.8 + assemblyProgress * 0.35 + Math.sin(elapsed * 1.8) * 0.08)
      coreGlowMat.opacity = 0.36 + assemblyProgress * 0.22 + macroFocus * 0.14
      coreShellMat.opacity = 0.18 + assemblyProgress * 0.16 + macroFocus * 0.12
      holoFieldUniforms.uTime.value = elapsed
      holoFieldUniforms.uPulse.value = 0.45 + assemblyProgress * 0.42 + macroFocus * 0.55
      latticeMat.opacity = 0.14 + assemblyProgress * 0.26 + macroFocus * 0.22
      latticeMesh.rotation.y = -elapsed * 0.18 - p * 1.2

      // Orbital rings converge smoothly from deconstructed Stage 1 into aligned core
      for (let i = 0; i < rings.length; i++) {
        const ring = rings[i]
        ring.mesh.position.set(
          ring.startOffset.x * deconstructSpread,
          ring.startOffset.y * deconstructSpread,
          ring.startOffset.z * deconstructSpread,
        )
        const scaleFactor = 1 + deconstructSpread * 0.22
        ring.mesh.scale.setScalar(scaleFactor)
        ring.mesh.rotation.x = ring.baseRot[0] + p * (0.45 + i * 0.12) + elapsed * 0.09 * (i % 2 === 0 ? 1 : -1)
        ring.mesh.rotation.y = ring.baseRot[1] + p * (0.65 - i * 0.08) + elapsed * 0.07
        ring.material.emissiveIntensity = 0.3 + assemblyProgress * 0.45 + macroFocus * 0.25
        ring.material.opacity = 0.55 + assemblyProgress * 0.32
      }

      // Geometric shields pull inward and tuck cleanly into orbit
      for (let i = 0; i < fragments.length; i++) {
        const frag = fragments[i]
        const factor = 0.58 + deconstructSpread * 0.85
        frag.mesh.position.set(
          frag.offset.x * factor,
          frag.offset.y * factor + Math.sin(elapsed + i) * 0.05 * (1 - finalSettle),
          frag.offset.z * factor,
        )
        frag.mesh.rotation.set(elapsed * 0.5 + i, elapsed * 0.4, 0)
      }

      // Neural nodes expand slightly during Stage 1, lock precisely onto lattice in Stage 2+
      const nodeSpread = 1 + deconstructSpread * 0.42
      for (let i = 0; i < nodeCount; i++) {
        const pt = nodePositions[i]
        dummy.position.set(pt.x * nodeSpread, pt.y * nodeSpread, pt.z * nodeSpread)
        const nodeScale = 0.85 + assemblyProgress * 0.4 + macroFocus * 0.35
        dummy.scale.setScalar(nodeScale)
        dummy.updateMatrix()
        nodeInstanced.setMatrixAt(i, dummy.matrix)
      }
      nodeInstanced.instanceMatrix.needsUpdate = true
      nodeMat.opacity = 0.45 + assemblyProgress * 0.45

      neuralLines.scale.setScalar(nodeSpread)
      lineMat.opacity = 0.1 + assemblyProgress * 0.38 + macroFocus * 0.22

      // Particles converge gently in Stage 2 and calm down in Stage 4
      const particleGather = 1 - assemblyProgress * 0.34
      const particleAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute
      const arr = particleAttr.array as Float32Array
      for (let i = 0; i < particleCount; i++) {
        const ix = i * 3
        arr[ix] = particleBasePos[ix] * particleGather
        arr[ix + 1] = particleBasePos[ix + 1] * particleGather + Math.sin(elapsed * 0.6 + i) * 0.06
        arr[ix + 2] = particleBasePos[ix + 2] * particleGather
      }
      particleAttr.needsUpdate = true
      particleMat.opacity = (0.58 - finalSettle * 0.35) * (isMobile ? 0.75 : 1)

      // Macro scanning sweep during Stage 3
      scannerMat.opacity = macroFocus * 0.55
      scannerMesh.position.y = Math.sin(elapsed * 1.7 + p * 6) * 0.95

      // Lighting intensity builds cleanly through Assembly & Macro Detail
      cobaltKey.intensity = 1.25 + assemblyProgress * 0.75 + macroFocus * 0.45
      tealCoreLight.intensity = 1.85 + assemblyProgress * 1.15 + macroFocus * 0.8

      renderer.render(scene, camera)

      if (!readyNotified) {
        readyNotified = true
        onProgress(100)
        onReady()
      }
    }

    const scheduleLoop = () => {
      if (disposed || rafId !== null) return
      const loop = (now: number) => {
        rafId = null
        if (disposed) return
        renderFrame(now)
        if (!reducedMotionRef.current && visibleRef.current && isTabVisible) {
          rafId = requestAnimationFrame(loop)
        }
      }
      rafId = requestAnimationFrame(loop)
    }

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    // Initial render guarantees immediate readiness even under reduced-motion
    renderFrame(performance.now())
    if (!reducedMotionRef.current && visibleRef.current && isTabVisible) {
      scheduleLoop()
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(320, Math.round(entry.contentRect.width))
        const h = Math.max(320, Math.round(entry.contentRect.height))
        currentWidth = w
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 768 ? 1.5 : 2))
        renderer.setSize(w, h, false)
        if (reducedMotionRef.current || !visibleRef.current) {
          renderFrame(performance.now())
        }
      }
    })
    resizeObserver.observe(container)

    const onVisibilityChange = () => {
      isTabVisible = document.visibilityState === 'visible'
      if (isTabVisible && visibleRef.current && !reducedMotionRef.current) {
        scheduleLoop()
      } else {
        stopLoop()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    // Keep reduced-motion users synchronized with scroll changes without idle spin loop
    const onScrollSync = () => {
      if (reducedMotionRef.current && visibleRef.current) {
        renderFrame(performance.now())
      }
    }
    window.addEventListener('scroll', onScrollSync, { passive: true })

    // Re-wake loop whenever hero becomes visible again
    const checkVisibilityInterval = window.setInterval(() => {
      if (visibleRef.current && isTabVisible && !reducedMotionRef.current && rafId === null) {
        scheduleLoop()
      } else if (!visibleRef.current && rafId !== null) {
        stopLoop()
      }
    }, 180)

    return () => {
      disposed = true
      stopLoop()
      window.clearInterval(checkVisibilityInterval)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('scroll', onScrollSync)
      resizeObserver.disconnect()
      for (const item of disposables) {
        item.dispose()
      }
      renderer.dispose()
    }
  }, [onProgress, onReady, progressRef, webglUnsupported])

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-[#05070B]">
      {webglUnsupported ? (
        <StaticFallbackCore />
      ) : (
        <canvas
          ref={canvasRef}
          className="pointer-events-none block h-full w-full"
          aria-label="Interactive 3D Medical Intelligence Core visualization"
        />
      )}

      {/* Radial obsidian vignette blending canvas seamlessly into #05070B */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(circle, transparent 55%, #05070B 100%)' }}
        aria-hidden="true"
      />
    </div>
  )
}
