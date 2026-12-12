import * as THREE from 'three'

export interface StudioEnvResult {
  envMap: THREE.Texture
  dispose: () => void
}

/**
 * Generates an in-memory studio reflection environment map via PMREMGenerator
 * so MeshPhysicalMaterial glass, transmission, and brushed alloys catch realistic highlights
 * without external HDR fetches.
 */
export function createClinicalStudioEnv(renderer: THREE.WebGLRenderer): StudioEnvResult {
  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()

  const envScene = new THREE.Scene()
  envScene.background = new THREE.Color('#04070D')

  const disposables: Array<{ dispose: () => void }> = []

  // Soft overhead cool key light panel
  const keyGeo = new THREE.PlaneGeometry(14, 6)
  const keyMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.5, 3.6), side: THREE.DoubleSide })
  const keyPanel = new THREE.Mesh(keyGeo, keyMat)
  keyPanel.position.set(0, 7, 4)
  keyPanel.lookAt(0, 0, 0)
  envScene.add(keyPanel)
  disposables.push(keyGeo, keyMat)

  // Left clinical teal accent softbox
  const tealGeo = new THREE.PlaneGeometry(10, 10)
  const tealMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 2.3, 2.1), side: THREE.DoubleSide })
  const tealPanel = new THREE.Mesh(tealGeo, tealMat)
  tealPanel.position.set(-7, -1, 3)
  tealPanel.lookAt(0, 0, 0)
  envScene.add(tealPanel)
  disposables.push(tealGeo, tealMat)

  // Right royal cobalt rim strip
  const cobaltGeo = new THREE.PlaneGeometry(8, 12)
  const cobaltMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 1.35, 3.1), side: THREE.DoubleSide })
  const cobaltPanel = new THREE.Mesh(cobaltGeo, cobaltMat)
  cobaltPanel.position.set(7.5, 2.5, -2)
  cobaltPanel.lookAt(0, 0, 0)
  envScene.add(cobaltPanel)
  disposables.push(cobaltGeo, cobaltMat)

  const renderTarget = pmrem.fromScene(envScene, 0.04)

  // Dispose temporary scene primitives immediately after baking cubemap
  for (const item of disposables) item.dispose()
  pmrem.dispose()

  return {
    envMap: renderTarget.texture,
    dispose: () => {
      renderTarget.dispose()
    },
  }
}
