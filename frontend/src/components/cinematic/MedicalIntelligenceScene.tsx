import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { createClinicalStudioEnv } from '@/components/3d/StudioEnvironment'
import heroBiophotonicsImg from '@/assets/images/hero-biophotonics-core.webp'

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
    grad.addColorStop(0.28, 'rgba(180, 206, 255, 0.85)')
    grad.addColorStop(0.65, 'rgba(54, 214, 192, 0.25)')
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
    float fresnel = pow(1.0 - max(dot(vNormalDir, vViewDir), 0.0), 2.7);
    float band = smoothstep(0.085, 0.0, abs(sin(vLocalPos.y * 4.4 - uTime * 2.0)));
    vec3 col = mix(uPrimary, uTeal, fresnel * 0.68 + band * 0.44);
    float alpha = clamp((fresnel * 0.54 + band * 0.28) * uPulse, 0.0, 0.82);
    gl_FragColor = vec4(col, alpha);
  }
`

function StaticFallbackCore() {
  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden bg-[#05070B]"
      aria-label="Static medical intelligence core visual fallback"
    >
      <img
        src={heroBiophotonicsImg}
        alt="MediCare biophotonic neural intelligence crystal core"
        className="masked-biophotonic h-[75%] w-auto max-w-[92%] object-contain opacity-90"
      />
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

    onProgress(18)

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

    const dpr = Math.min(window.devicePixelRatio || 1, isMobileInit ? 1.5 : 2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(initialWidth, initialHeight, false)
    renderer.setClearColor(0x05070b, 1)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.18

    onProgress(40)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2('#05070B', 0.045)

    const studioEnv = createClinicalStudioEnv(renderer)
    scene.environment = studioEnv.envMap

    const camera = new THREE.PerspectiveCamera(42, initialWidth / initialHeight, 0.1, 100)
    camera.position.set(0, 0, 7.8)

    // Restrained Selective HDR Post-Processing Bloom with MSAA WebGL2 target on desktop
    let composer: EffectComposer | null = null
    let composerTarget: THREE.WebGLRenderTarget | null = null
    let bloomPass: UnrealBloomPass | null = null
    const useComposer = !isMobileInit
    if (useComposer) {
      try {
        const isWebGL2 = renderer.capabilities.isWebGL2
        composerTarget = new THREE.WebGLRenderTarget(initialWidth, initialHeight, {
          type: THREE.HalfFloatType,
          samples: isWebGL2 ? 4 : 0,
        })
        composer = new EffectComposer(renderer, composerTarget)
        composer.setPixelRatio(dpr)
        composer.setSize(initialWidth, initialHeight)
        const renderPass = new RenderPass(scene, camera)
        composer.addPass(renderPass)
        bloomPass = new UnrealBloomPass(
          new THREE.Vector2(initialWidth, initialHeight),
          0.28,
          0.68,
          0.84,
        )
        composer.addPass(bloomPass)
      } catch {
        composer = null
      }
    }

    // Studio Lighting Rig
    const ambientLight = new THREE.AmbientLight('#9BA9BD', 0.42)
    scene.add(ambientLight)

    const cobaltKey = new THREE.DirectionalLight('#7B9CFF', 1.75)
    cobaltKey.position.set(5, 4, 6)
    scene.add(cobaltKey)

    const tealCoreLight = new THREE.PointLight('#36D6C0', 2.8, 18)
    tealCoreLight.position.set(-2.5, -1.5, 3.5)
    scene.add(tealCoreLight)

    const deepBlueRim = new THREE.PointLight('#456BFF', 1.8, 22)
    deepBlueRim.position.set(4.0, 3.2, -3.5)
    scene.add(deepBlueRim)

    const rootGroup = new THREE.Group()
    scene.add(rootGroup)

    const disposables: Array<{ dispose: () => void }> = [studioEnv]
    if (composerTarget) disposables.push(composerTarget)

    // Soft radial atmospheric glow sprites behind the intelligence core (zero hard geometry seams)
    const coreGlowTex = createGlowParticleTexture()
    const haloBlueMat = new THREE.SpriteMaterial({
      map: coreGlowTex,
      color: '#456BFF',
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const haloBlue = new THREE.Sprite(haloBlueMat)
    haloBlue.position.set(0.3, 0.2, -1.8)
    haloBlue.scale.set(6.4, 6.4, 1)
    rootGroup.add(haloBlue)
    disposables.push(coreGlowTex, haloBlueMat)

    // 1. Physically-Based Smoked Obsidian Glass Core + Glowing Nucleus + Meridian Rings
    const nucleusGeo = new THREE.SphereGeometry(0.28, 36, 36)
    const nucleusMat = new THREE.MeshStandardMaterial({
      color: '#36D6C0',
      emissive: '#36D6C0',
      emissiveIntensity: 1.05,
      roughness: 0.18,
      metalness: 0.25,
    })
    const nucleusMesh = new THREE.Mesh(nucleusGeo, nucleusMat)
    rootGroup.add(nucleusMesh)
    disposables.push(nucleusGeo, nucleusMat)

    const coreGlowMat = new THREE.SpriteMaterial({
      map: coreGlowTex,
      color: '#36D6C0',
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const coreGlowSprite = new THREE.Sprite(coreGlowMat)
    coreGlowSprite.scale.set(2.1, 2.1, 1)
    rootGroup.add(coreGlowSprite)
    disposables.push(coreGlowMat)

    const coreShellGeo = new THREE.SphereGeometry(1.06, 48, 48)
    const coreShellMat = new THREE.MeshPhysicalMaterial({
      color: '#0D1526',
      emissive: '#101B33',
      emissiveIntensity: 0.32,
      transmission: 0.82,
      roughness: 0.1,
      metalness: 0.06,
      ior: 1.5,
      thickness: 1.35,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.6,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    })
    const coreShellMesh = new THREE.Mesh(coreShellGeo, coreShellMat)
    rootGroup.add(coreShellMesh)
    disposables.push(coreShellGeo, coreShellMat)

    // Sculpted Inner Precision Meridian Spheres (replacing low-poly icosahedron cages)
    const meridianGeo = new THREE.TorusGeometry(0.76, 0.011, 14, 96)
    const meridianMat = new THREE.MeshStandardMaterial({
      color: '#7B9CFF',
      emissive: '#7B9CFF',
      emissiveIntensity: 0.4,
      metalness: 0.85,
      roughness: 0.18,
      transparent: true,
      opacity: 0.65,
    })
    const meridianGroup = new THREE.Group()
    const mRingA = new THREE.Mesh(meridianGeo, meridianMat)
    const mRingB = new THREE.Mesh(meridianGeo, meridianMat)
    mRingB.rotation.y = Math.PI / 2
    const mRingC = new THREE.Mesh(meridianGeo, meridianMat)
    mRingC.rotation.x = Math.PI / 2
    meridianGroup.add(mRingA, mRingB, mRingC)
    rootGroup.add(meridianGroup)
    disposables.push(meridianGeo, meridianMat)

    // Custom GLSL Fresnel + scanning energy pulse membrane
    const holoFieldGeo = new THREE.SphereGeometry(1.24, 44, 44)
    const holoFieldUniforms = {
      uTime: { value: 0 },
      uPulse: { value: 0.7 },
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

    // 2. Concentric Studio Metallic Orbital Rings
    const ringSpecs: Array<{
      radius: number
      tube: number
      color: string
      rot: [number, number, number]
      offset: THREE.Vector3
    }> = [
      { radius: 1.58, tube: 0.017, color: '#36D6C0', rot: [0.35, 0.2, 0.0], offset: new THREE.Vector3(-0.7, 0.5, 1.3) },
      { radius: 1.92, tube: 0.02, color: '#7B9CFF', rot: [1.1, -0.4, 0.2], offset: new THREE.Vector3(0.85, -0.35, 1.7) },
      { radius: 2.26, tube: 0.014, color: '#9BA9BD', rot: [-0.65, 0.75, 0.4], offset: new THREE.Vector3(-0.95, -0.6, -1.2) },
      { radius: 2.62, tube: 0.016, color: '#456BFF', rot: [0.22, -0.95, -0.35], offset: new THREE.Vector3(1.1, 0.7, -1.4) },
      { radius: 2.98, tube: 0.011, color: '#36D6C0', rot: [-1.25, 0.25, 0.65], offset: new THREE.Vector3(0.0, 0.95, 1.9) },
    ]

    const rings: Array<{
      mesh: THREE.Mesh
      material: THREE.MeshStandardMaterial
      baseRot: [number, number, number]
      startOffset: THREE.Vector3
    }> = []

    for (const spec of ringSpecs) {
      const geo = new THREE.TorusGeometry(spec.radius, spec.tube, 20, 128)
      const mat = new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.24,
        roughness: 0.22,
        metalness: 0.88,
        envMapIntensity: 1.4,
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
        baseRot: spec.rot,
        startOffset: spec.offset,
      })
    }

    onProgress(70)

    // 3. Refracting Obsidian Crystal Nodes in Orbit
    const fragGeo = new THREE.OctahedronGeometry(0.14, 1)
    const fragMat = new THREE.MeshPhysicalMaterial({
      color: '#7B9CFF',
      emissive: '#456BFF',
      emissiveIntensity: 0.42,
      transmission: 0.45,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.85,
      roughness: 0.14,
      metalness: 0.3,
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

    // 4. Neural Receptor Nodes + Curved Optical Signal Packets (CatmullRomCurve3)
    const nodeCount = isMobileInit ? 20 : 32
    const nodeRadius = 1.46
    const nodePositions = fibonacciSpherePoints(nodeCount, nodeRadius)
    const nodeGeo = new THREE.SphereGeometry(0.038, 14, 14)
    const nodeMat = new THREE.MeshBasicMaterial({
      color: '#36D6C0',
      transparent: true,
      opacity: 0.88,
    })
    const nodeInstanced = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount)
    rootGroup.add(nodeInstanced)
    disposables.push(nodeGeo, nodeMat)

    const dummy = new THREE.Object3D()
    const edgeVertices: number[] = []
    const neuralCurves: THREE.CatmullRomCurve3[] = []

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
      if (i % 3 === 0) {
        const pt = nodePositions[i]
        const mid = pt.clone().multiplyScalar(0.55).add(new THREE.Vector3(0, 0.16, 0.12))
        neuralCurves.push(new THREE.CatmullRomCurve3([pt.clone(), mid, new THREE.Vector3(0, 0, 0)]))
        edgeVertices.push(0, 0, 0, pt.x, pt.y, pt.z)
      }
    }

    const lineGeo = new THREE.BufferGeometry()
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgeVertices, 3))
    const lineMat = new THREE.LineBasicMaterial({
      color: '#7B9CFF',
      transparent: true,
      opacity: 0.24,
    })
    const neuralLines = new THREE.LineSegments(lineGeo, lineMat)
    rootGroup.add(neuralLines)
    disposables.push(lineGeo, lineMat)

    // Animated Signal Packets traveling along radial neural tracts
    const pulsePacketGeo = new THREE.SphereGeometry(0.042, 10, 10)
    const pulsePacketMat = new THREE.MeshBasicMaterial({
      color: '#FFFFFF',
      transparent: true,
      opacity: 0.9,
    })
    const signalPackets = new THREE.InstancedMesh(
      pulsePacketGeo,
      pulsePacketMat,
      neuralCurves.length,
    )
    rootGroup.add(signalPackets)
    disposables.push(pulsePacketGeo, pulsePacketMat)

    // 5. Clinical Data Particle Starfield
    const particleCount = isMobileInit ? 120 : 260
    const particleBasePos = new Float32Array(particleCount * 3)
    const particleCurrentPos = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      const r = 2.0 + Math.random() * 4.4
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
      color: '#9BA9BD',
      size: isMobileInit ? 0.075 : 0.07,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const particleSystem = new THREE.Points(particleGeo, particleMat)
    rootGroup.add(particleSystem)
    disposables.push(particleGeo, particleMat, particleTexture)

    // 6. Macro Scanning Equatorial Halo (prominent during Stage 3 Macro Detail)
    const scannerGeo = new THREE.RingGeometry(1.34, 1.39, 96)
    const scannerMat = new THREE.MeshBasicMaterial({
      color: '#36D6C0',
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

    let pointerX = 0
    let pointerY = 0
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.28
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.2
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    let currentWidth = initialWidth
    let isTabVisible = document.visibilityState === 'visible'
    let rafId: number | null = null
    let disposed = false
    const startClock = performance.now()
    let readyNotified = false
    const tmpPoint = new THREE.Vector3()

    const renderFrame = (now: number) => {
      if (disposed) return
      const elapsed = reducedMotionRef.current ? 0 : Math.max(0, (now - startClock) * 0.001)
      const p = Math.max(0, Math.min(1, progressRef.current))
      const isMobile = currentWidth < 768

      const deconstructSpread = 1 - smoothstep(0.18, 0.62, p)
      const assemblyProgress = smoothstep(0.22, 0.65, p)
      const macroFocus = smoothstep(0.58, 0.82, p) * (1 - smoothstep(0.86, 0.98, p))
      const finalSettle = smoothstep(0.86, 1.0, p)

      const targetCamZ =
        (isMobile ? 9.3 : 7.8) -
        assemblyProgress * (isMobile ? 1.55 : 1.5) -
        macroFocus * (isMobile ? 1.55 : 2.15) +
        finalSettle * (isMobile ? 1.1 : 1.15)

      const targetGroupX = isMobile
        ? 0
        : (1 - smoothstep(0.55, 0.72, p)) * 1.45 - macroFocus * 1.45
      const targetGroupY = isMobile ? 1.45 : 0

      camera.position.z += (targetCamZ - camera.position.z) * 0.12
      camera.position.x += (pointerX - camera.position.x) * 0.08
      camera.position.y += (-pointerY - camera.position.y) * 0.08
      camera.lookAt(0, 0, 0)

      rootGroup.position.x += (targetGroupX - rootGroup.position.x) * 0.12
      rootGroup.position.y += (targetGroupY - rootGroup.position.y) * 0.12

      const baseScale = isMobile ? 0.62 : 1.0
      rootGroup.scale.setScalar(baseScale)

      rootGroup.rotation.y = p * Math.PI * 1.4 + elapsed * 0.12
      rootGroup.rotation.x = Math.sin(p * Math.PI) * 0.24 + Math.sin(elapsed * 0.3) * 0.04

      const corePulse = 1 + Math.sin(elapsed * 2.0) * 0.045 + macroFocus * 0.1
      nucleusMesh.scale.setScalar(corePulse)
      nucleusMat.emissiveIntensity = 0.7 + assemblyProgress * 0.48 + macroFocus * 0.32
      meridianGroup.rotation.y = elapsed * 0.24 + p * 0.9
      meridianGroup.rotation.x = elapsed * 0.14
      coreGlowSprite.scale.setScalar(1.9 + assemblyProgress * 0.35 + Math.sin(elapsed * 1.8) * 0.08)
      coreGlowMat.opacity = 0.34 + assemblyProgress * 0.22 + macroFocus * 0.14
      holoFieldUniforms.uTime.value = elapsed
      holoFieldUniforms.uPulse.value = 0.48 + assemblyProgress * 0.45 + macroFocus * 0.55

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
        ring.material.emissiveIntensity = 0.2 + assemblyProgress * 0.25 + macroFocus * 0.16
        ring.material.opacity = 0.58 + assemblyProgress * 0.28
      }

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

      const nodeSpread = 1 + deconstructSpread * 0.42
      for (let i = 0; i < nodeCount; i++) {
        const pt = nodePositions[i]
        dummy.position.set(pt.x * nodeSpread, pt.y * nodeSpread, pt.z * nodeSpread)
        const nodeScale = 0.88 + assemblyProgress * 0.38 + macroFocus * 0.34
        dummy.scale.setScalar(nodeScale)
        dummy.updateMatrix()
        nodeInstanced.setMatrixAt(i, dummy.matrix)
      }
      nodeInstanced.instanceMatrix.needsUpdate = true
      nodeMat.opacity = 0.48 + assemblyProgress * 0.44

      neuralLines.scale.setScalar(nodeSpread)
      lineMat.opacity = 0.12 + assemblyProgress * 0.36 + macroFocus * 0.22

      // Stream animated luminous signal packets inward along radial pathways
      for (let i = 0; i < neuralCurves.length; i++) {
        const rawU = ((elapsed * 0.42 + i / neuralCurves.length) % 1 + 1) % 1
        const u = Math.min(0.9999, Math.max(0.0001, rawU))
        neuralCurves[i].getPointAt(u, tmpPoint)
        dummy.position.copy(tmpPoint).multiplyScalar(nodeSpread)
        dummy.scale.setScalar(0.65 + assemblyProgress * 0.55)
        dummy.updateMatrix()
        signalPackets.setMatrixAt(i, dummy.matrix)
      }
      signalPackets.instanceMatrix.needsUpdate = true
      signalPackets.visible = !reducedMotionRef.current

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
      particleMat.opacity = (0.55 - finalSettle * 0.32) * (isMobile ? 0.75 : 1)

      scannerMat.opacity = macroFocus * 0.58
      scannerMesh.position.y = Math.sin(elapsed * 1.7 + p * 6) * 0.95

      cobaltKey.intensity = 1.45 + assemblyProgress * 0.65 + macroFocus * 0.4
      tealCoreLight.intensity = 2.2 + assemblyProgress * 1.1 + macroFocus * 0.7

      if (composer) {
        composer.render()
      } else {
        renderer.render(scene, camera)
      }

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
        const newDpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.5 : 2)
        renderer.setPixelRatio(newDpr)
        renderer.setSize(w, h, false)
        if (composer) {
          composer.setPixelRatio(newDpr)
          composer.setSize(w, h)
        }
        if (bloomPass) {
          bloomPass.setSize(w, h)
        }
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

    const onScrollSync = () => {
      if (reducedMotionRef.current && visibleRef.current) {
        renderFrame(performance.now())
      }
    }
    window.addEventListener('scroll', onScrollSync, { passive: true })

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
      window.removeEventListener('pointermove', onPointerMove)
      resizeObserver.disconnect()
      for (const item of disposables) {
        item.dispose()
      }
      composer?.dispose()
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

      {/* Subtle layered Nano Banana atmosphere around periphery */}
      <img
        src={heroBiophotonicsImg}
        alt=""
        aria-hidden="true"
        className="masked-biophotonic pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.18] mix-blend-screen"
      />

      {/* Radial obsidian vignette blending canvas seamlessly into #05070B */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(circle, transparent 52%, #05070B 100%)' }}
        aria-hidden="true"
      />
    </div>
  )
}
