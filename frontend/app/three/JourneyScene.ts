import * as THREE from 'three'
import { STOPS } from './journey'
import { PhotoWorld, fillingFov } from './PhotoWorld'
import { Stage } from './Stage'

/** Share of a stop's stretch that is spent inside the cloud, at each end. */
const CLOUDED = 0.13

/** The scroll story: the camera walks through each photograph and passes to the next one inside a cloud. */
export class JourneyScene extends Stage {
  progress = 0

  private readonly worlds: (PhotoWorld | undefined)[] = []
  private readonly requested = new Set<number>()
  private readonly lean = new THREE.Vector2()
  private readonly drag = new THREE.Vector2()
  private readonly snow = createSnow()
  private eased = 0

  constructor(canvas: HTMLCanvasElement, private readonly small: boolean) {
    super(canvas, { maxPixelRatio: small ? 1.5 : 1.75 })
    // photographs already have the light in them
    this.renderer.toneMapping = THREE.NoToneMapping
    this.snow.renderOrder = 20
    this.scene.add(this.snow)
    this.listenToDrag()
  }

  async load() {
    this.eased = this.progress
    await this.request(this.stopAt(this.progress).index)
  }

  protected update(delta: number, elapsed: number) {
    this.eased = this.calm ? this.progress : THREE.MathUtils.damp(this.eased, this.progress, 5, delta)
    const { index, share } = this.stopAt(this.eased), world = this.worlds[index]
    for (const near of [index, index + 1, index - 1]) void this.request(near).catch(() => undefined)
    this.worlds.forEach((each, i) => { if (each) each.object.visible = i === index })
    this.scene.background = new THREE.Color(STOPS[index]!.mist)
    this.snow.visible = STOPS[index]!.id === 'snow' && !this.calm
    if (!world) return

    const arriving = index === 0 ? 0 : 1 - share / CLOUDED, leaving = index === STOPS.length - 1 ? 0 : 1 - (1 - share) / CLOUDED
    world.setMist(THREE.MathUtils.smoothstep(Math.max(arriving, leaving), 0, 1), elapsed)
    this.moveCamera(index, share, world.aspect, delta)
    if (this.snow.visible) fall(this.snow, elapsed)
  }

  private moveCamera(index: number, share: number, photoAspect: number, delta: number) {
    const { from, to, aim, tallAim = 0 } = STOPS[index]!, walked = this.calm ? 0.35 : share
    this.lean.x = THREE.MathUtils.damp(this.lean.x, this.drag.x + this.pointer.x * 0.13, 5, delta)
    this.lean.y = THREE.MathUtils.damp(this.lean.y, this.drag.y - this.pointer.y * 0.05, 5, delta)
    this.drag.multiplyScalar(Math.exp(-delta * 0.7))

    this.camera.position.set(...from).lerp(new THREE.Vector3(...to), walked)
    this.camera.position.x += this.lean.x
    this.camera.position.y += this.lean.y
    const tall = this.camera.aspect < 1
    this.camera.fov = fillingFov(photoAspect, this.camera.aspect)
    this.camera.updateProjectionMatrix()
    this.camera.lookAt(aim[0] + (tall ? tallAim * -aim[2] : 0), aim[1], aim[2])
  }

  private stopAt(progress: number) {
    const along = Math.min(progress, 0.9999) * STOPS.length
    return { index: Math.floor(along), share: along % 1 }
  }

  private async request(index: number) {
    const stop = STOPS[index]
    if (!stop || this.requested.has(index)) return
    this.requested.add(index)
    const world = await PhotoWorld.load(stop.id, { small: this.small, mistColour: stop.mist })
    if (this.isDisposed) return world.dispose()
    world.object.visible = false
    this.worlds[index] = world
    this.scene.add(world.object)
  }

  private listenToDrag() {
    let last: { x: number, y: number } | undefined
    this.listen(this.canvas, 'pointerdown', (event) => { last = { x: event.clientX, y: event.clientY } })
    this.listen(window, 'pointermove', (event) => {
      if (!last) return
      this.drag.x = THREE.MathUtils.clamp(this.drag.x - (event.clientX - last.x) * 0.0016, -0.42, 0.42)
      if (event.pointerType === 'mouse') this.drag.y = THREE.MathUtils.clamp(this.drag.y + (event.clientY - last.y) * 0.0008, -0.1, 0.2)
      last = { x: event.clientX, y: event.clientY }
    })
    for (const end of ['pointerup', 'pointercancel'] as const) this.listen(window, end, () => { last = undefined })
  }
}

const FLAKES = 700, BOX = [7, 4, 6] as const

/** Snow blown across the slope, some of it closer to the camera than the climbers. */
function createSnow() {
  const seeds = new Float32Array(FLAKES * 3).map(() => Math.random())
  const flakes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: '#ffffff', size: 0.016, transparent: true, opacity: 0.8, depthTest: false }))
  flakes.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(FLAKES * 3), 3))
  flakes.userData.seeds = seeds
  flakes.frustumCulled = false
  return flakes
}

function fall(flakes: THREE.Points, time: number) {
  const { seeds } = flakes.userData as { seeds: Float32Array }, position = flakes.geometry.getAttribute('position')
  for (let i = 0; i < FLAKES; i++) {
    const [x, y, z] = [seeds[i * 3]!, seeds[i * 3 + 1]!, seeds[i * 3 + 2]!]
    position.setXYZ(i, ((x + time * (0.05 + z * 0.04)) % 1 - 0.5) * BOX[0], ((y - time * (0.06 + x * 0.05)) % 1 + 1) % 1 * BOX[1] - BOX[1] / 2, -0.6 - z * BOX[2])
  }
  position.needsUpdate = true
}
