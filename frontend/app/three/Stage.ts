import * as THREE from 'three'

export interface StageOptions {
  alpha?: boolean
  fov?: number
  /** Highest pixel ratio to draw at; the stage goes lower by itself on slow machines. */
  maxPixelRatio?: number
}

/**
 * What every 3D view shares: a renderer, a camera, a frame loop that only runs on screen, a resolution
 * that adapts to the machine, and a complete clean-up. Subclasses fill in `update`.
 */
export abstract class Stage {
  readonly scene = new THREE.Scene()
  readonly camera: THREE.PerspectiveCamera
  protected readonly renderer: THREE.WebGLRenderer
  /** Pointer position over the page, eased, from -1 to 1 on both axes. */
  protected readonly pointer = new THREE.Vector2()
  protected readonly calm = matchMedia('(prefers-reduced-motion: reduce)').matches

  private readonly pointerTarget = new THREE.Vector2()
  private readonly clock = new THREE.Timer()
  private readonly cleanups: (() => void)[] = []
  private pixelRatio: number
  private frame = 0
  private slowFrames = 0
  private onScreen = false
  private disposed = false

  constructor(protected readonly canvas: HTMLCanvasElement, options: StageOptions = {}) {
    this.pixelRatio = Math.min(devicePixelRatio, options.maxPixelRatio ?? 1.75)
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: options.alpha ?? false, powerPreference: 'high-performance' })
    this.renderer.toneMapping = THREE.NeutralToneMapping
    this.camera = new THREE.PerspectiveCamera(options.fov ?? 40, 1, 0.01, 200)

    const resizer = new ResizeObserver(() => this.resize())
    resizer.observe(canvas)
    const watcher = new IntersectionObserver(([entry]) => this.setOnScreen(entry!.isIntersecting), { rootMargin: '10%' })
    watcher.observe(canvas)
    this.cleanups.push(() => resizer.disconnect(), () => watcher.disconnect())
    this.listen(window, 'pointermove', (event) => {
      if (event.pointerType === 'mouse')
        this.pointerTarget.set((event.clientX / innerWidth) * 2 - 1, (event.clientY / innerHeight) * 2 - 1)
    })
    this.resize()
  }

  /** Called once per drawn frame. `delta` is in seconds and never larger than a tenth. */
  protected abstract update(delta: number, elapsed: number): void

  protected listen<K extends keyof HTMLElementEventMap>(
    target: Window | HTMLElement, type: K, handler: (event: HTMLElementEventMap[K]) => void,
  ) {
    target.addEventListener(type, handler as EventListener, { passive: true })
    this.cleanups.push(() => target.removeEventListener(type, handler as EventListener))
  }

  protected onDispose(cleanup: () => void) {
    this.cleanups.push(cleanup)
  }

  protected get isDisposed() {
    return this.disposed
  }

  protected resize() {
    const { clientWidth: width, clientHeight: height } = this.canvas
    if (!width || !height) return
    this.renderer.setPixelRatio(this.pixelRatio)
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    if (this.onScreen) this.draw(0)
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    cancelAnimationFrame(this.frame)
    this.cleanups.forEach(cleanup => cleanup())
    disposeTree(this.scene)
    this.renderer.dispose()
    this.renderer.forceContextLoss()
  }

  private setOnScreen(visible: boolean) {
    if (visible === this.onScreen) return
    this.onScreen = visible
    cancelAnimationFrame(this.frame)
    if (visible) {
      this.clock.reset()
      this.frame = requestAnimationFrame(this.loop)
    }
  }

  private readonly loop = (time: number) => {
    this.frame = requestAnimationFrame(this.loop)
    this.clock.update(time)
    const delta = this.clock.getDelta()
    this.adapt(delta)
    this.draw(Math.min(delta, 0.1))
  }

  private draw(delta: number) {
    this.pointer.lerp(this.pointerTarget, 1 - Math.exp(-delta * 4))
    this.update(delta, this.clock.getElapsed())
    this.renderer.render(this.scene, this.camera)
  }

  /** After about a second of slow frames, draw fewer pixels instead of stuttering. */
  private adapt(delta: number) {
    this.slowFrames = delta > 1 / 32 && delta < 1 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 2)
    if (this.slowFrames < 24 || this.pixelRatio <= 0.75) return
    this.slowFrames = 0
    this.pixelRatio = Math.max(0.75, this.pixelRatio * 0.8)
    this.resize()
  }
}

function disposeTree(root: THREE.Object3D) {
  root.traverse((node) => {
    const { geometry, material } = node as THREE.Mesh
    geometry?.dispose()
    for (const each of [material].flat()) {
      if (!each) continue
      for (const value of Object.values(each)) if (value instanceof THREE.Texture) value.dispose()
      each.dispose()
    }
  })
}
