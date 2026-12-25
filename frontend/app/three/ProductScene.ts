import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { loadModel, type LoadedModel } from './models'
import { Stage } from './Stage'

export interface ProductSceneOptions {
  tilt?: number
  /** Draw a soft shadow under the product. Leave out where it floats over the edge of a panel. */
  shadow?: boolean
}

/** One product on a turntable, lit like a studio photograph. */
export class ProductScene extends Stage {
  private readonly controls: OrbitControls
  private model?: LoadedModel

  constructor(canvas: HTMLCanvasElement, private readonly options: ProductSceneOptions = {}) {
    super(canvas, { alpha: true, fov: 24, maxPixelRatio: 2 })
    const studio = new THREE.PMREMGenerator(this.renderer), room = new RoomEnvironment()
    this.scene.environment = studio.fromScene(room, 0.04).texture
    this.scene.environmentIntensity = 0.8
    room.dispose()
    studio.dispose()
    const key = new THREE.DirectionalLight('#fff4e6', 1.8)
    key.position.set(2, 4, 3)
    this.scene.add(key)

    this.controls = new OrbitControls(this.camera, canvas)
    Object.assign(this.controls, {
      enablePan: false, enableZoom: false, enableDamping: true, autoRotate: !this.calm, autoRotateSpeed: 1.6,
      minPolarAngle: 0.5, maxPolarAngle: 1.62,
    })
    // the wheel and a vertical swipe belong to the page; zooming has its own buttons
    canvas.style.touchAction = 'pan-y'
    this.controls.addEventListener('start', () => { this.controls.autoRotate = false })
    this.onDispose(() => this.controls.dispose())
  }

  async load(path: string) {
    const model = await loadModel(path)
    if (this.isDisposed) return []
    this.model = model
    const box = new THREE.Box3().setFromObject(model.object), size = box.getSize(new THREE.Vector3())
    model.object.position.y = -size.y / 2
    model.object.rotation.z = this.options.tilt ?? 0
    this.scene.add(model.object)
    if (this.options.shadow ?? true) this.scene.add(contactShadow(Math.max(size.x, size.z), -size.y / 2 - 0.004))
    // whichever is tighter: the height, or the widest side it shows while turning
    const reach = Math.max(size.y * 1.45, Math.hypot(size.x, size.z) * 1.12 / this.camera.aspect)
    this.camera.position.set(0.55, 0.32, 0.85).normalize().multiplyScalar(reach / (2 * Math.tan(THREE.MathUtils.degToRad(12))))
    this.controls.minDistance = this.camera.position.length() * 0.5
    this.controls.maxDistance = this.camera.position.length() * 1.15
    this.controls.update()
    return model.variants
  }

  useVariant(index: number) {
    return this.model?.useVariant(index)
  }

  /** For the arrow buttons, so the model can be turned without a pointer. */
  turn(step: number) {
    this.controls.autoRotate = false
    const angle = new THREE.Spherical().setFromVector3(this.camera.position)
    angle.theta += step
    this.camera.position.setFromSpherical(angle)
  }

  /** Above 1 comes closer. The controls keep it between their limits. */
  zoom(factor: number) {
    this.controls.autoRotate = false
    this.camera.position.divideScalar(factor)
  }

  protected update(delta: number) {
    this.controls.update(delta)
  }
}

function contactShadow(width: number, y: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const brush = canvas.getContext('2d')!, soft = brush.createRadialGradient(64, 64, 0, 64, 64, 64)
  soft.addColorStop(0, 'rgba(6,39,46,.42)')
  soft.addColorStop(0.55, 'rgba(6,39,46,.16)')
  soft.addColorStop(1, 'rgba(6,39,46,0)')
  brush.fillStyle = soft
  brush.fillRect(0, 0, 128, 128)
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 1.5, width * 1.5),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = y
  return shadow
}
