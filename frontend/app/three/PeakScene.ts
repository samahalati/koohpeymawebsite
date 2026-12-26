import * as THREE from 'three'
import { PhotoWorld, fillingFov } from './PhotoWorld'
import { Stage } from './Stage'

/** A photographed peak without its sky. It leans with the pointer and swings round when dragged. */
export class PeakScene extends Stage {
  private readonly lean = new THREE.Vector2()
  private drag = 0
  private aspect = 1

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, { alpha: true })
    this.renderer.toneMapping = THREE.NoToneMapping
    let last: number | undefined
    this.listen(canvas, 'pointerdown', (event) => {
      last = event.clientX
      canvas.setPointerCapture(event.pointerId)
    })
    this.listen(canvas, 'pointermove', (event) => {
      if (last === undefined) return
      this.drag = THREE.MathUtils.clamp(this.drag - (event.clientX - last) * 0.006, -1.5, 1.5)
      last = event.clientX
    })
    for (const end of ['pointerup', 'pointercancel'] as const) this.listen(canvas, end, () => { last = undefined })
  }

  async load() {
    const world = await PhotoWorld.load('peak', { small: innerWidth < 700 })
    if (this.isDisposed) return world.dispose()
    this.aspect = world.aspect
    this.scene.add(world.object)
  }

  protected update(delta: number, elapsed: number) {
    const drift = this.calm ? 0 : Math.sin(elapsed * 0.4) * 0.16
    this.lean.x = THREE.MathUtils.damp(this.lean.x, this.drag + drift + this.pointer.x * 0.35, 4, delta)
    this.lean.y = THREE.MathUtils.damp(this.lean.y, -this.pointer.y * 0.12, 4, delta)
    this.drag *= Math.exp(-delta * 0.5)
    this.camera.fov = fillingFov(this.aspect, this.camera.aspect, 1.1)
    this.camera.updateProjectionMatrix()
    this.camera.position.set(this.lean.x, this.lean.y, 0)
    this.camera.lookAt(-0.75, 1.15, -9)
  }
}
