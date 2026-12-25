import * as THREE from 'three'
import { assetUrl } from '~/utils/assets'

/** What tools/photo-to-3d wrote next to the pictures. Rectangles are shares of the photo: left, top, right, bottom. */
interface Manifest { aspect: number, grid: [columns: number, rows: number], layers: [number, number, number, number][] }

const NEAREST = 1, FARTHEST = 16
/** Height of the original camera's view. A guess, but any normal lens is close to it. */
const PHOTO_FOV = 46

const vertexShader = /* glsl */`
  attribute float distance;
  varying vec2 vUv;
  varying float vDistance;
  void main(){
    vUv = uv;
    vDistance = distance;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`

const fragmentShader = /* glsl */`
  uniform sampler2D map;
  uniform vec3 mistColour;
  uniform float mist, time;
  varying vec2 vUv;
  varying float vDistance;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
  void main(){
    vec4 texel = texture2D(map, vUv);
    vec2 p = gl_FragCoord.xy * .0032 + vec2(time * .05, 0.);
    float cloud = noise(p) * .5 + noise(p * 2.1 + 5.) * .3 + noise(p * 4.3) * .2;
    // the cloud comes in from the distance and swallows the nearest things last
    float reach = mist * 2.1 - (1. - smoothstep(${NEAREST.toFixed(1)}, 9., vDistance)) * .6 + (cloud - .5) * .7 * step(.001, mist);
    gl_FragColor = vec4(mix(texel.rgb, mistColour, clamp(reach, 0., 1.) * step(.001, mist)), texel.a);
    #include <colorspace_fragment>
  }`

/**
 * One photograph rebuilt as a place. The photo was cut into layers by measured depth, what each layer hid was
 * painted in, and here every layer is pushed back to its real distance, so a camera can move through it.
 */
export class PhotoWorld {
  readonly object = new THREE.Group()

  private constructor(readonly aspect: number, private readonly uniforms: { mist: THREE.IUniform<number>, time: THREE.IUniform<number> }) {}

  static async load(name: string, options: { small: boolean, mistColour?: string }) {
    const folder = assetUrl(`/journey/${name}`)
    const [manifest, depth] = await Promise.all([
      fetch(`${folder}/scene.json`).then(response => response.json() as Promise<Manifest>),
      fetch(`${folder}/depth.bin`).then(response => response.arrayBuffer()).then(buffer => new Uint16Array(buffer)),
    ])
    const loader = new THREE.TextureLoader()
    const textures = await Promise.all(manifest.layers.map((_, i) => loader.loadAsync(`${folder}/${i}${options.small ? '-small' : ''}.webp`)))
    const shared = { mist: { value: 0 }, time: { value: 0 }, mistColour: { value: new THREE.Color(options.mistColour ?? '#ffffff') } }
    const world = new PhotoWorld(manifest.aspect, shared)
    const size = (manifest.grid[0] + 1) * (manifest.grid[1] + 1)
    textures.forEach((map, i) => {
      map.colorSpace = THREE.SRGBColorSpace
      map.anisotropy = 4
      const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, transparent: true, depthWrite: false, depthTest: false, uniforms: { ...shared, map: { value: map } } })
      const layer = new THREE.Mesh(layerGeometry(manifest, i, depth.subarray(i * size, (i + 1) * size)), material)
      layer.renderOrder = i
      layer.frustumCulled = false
      world.object.add(layer)
    })
    return world
  }

  /** 0 is clear air, 1 is inside the cloud. */
  setMist(amount: number, time: number) {
    this.uniforms.mist.value = amount
    this.uniforms.time.value = time
  }

  dispose() {
    this.object.removeFromParent()
    this.object.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return
      node.geometry.dispose()
      node.material.uniforms.map.value.dispose()
      node.material.dispose()
    })
  }
}

/** The widest vertical view, in degrees, that a photo still fills completely, less a margin to move in. */
export function fillingFov(photoAspect: number, viewAspect: number, margin = 0.84) {
  const half = Math.tan(THREE.MathUtils.degToRad(PHOTO_FOV / 2)) * margin
  return THREE.MathUtils.radToDeg(2 * Math.atan(Math.min(half, half * photoAspect / viewAspect)))
}

function layerGeometry({ aspect, grid: [columns, rows], layers }: Manifest, index: number, depth: Uint16Array) {
  const [left, top, right, bottom] = layers[index]!
  const position: number[] = [], uv: number[] = [], distances: number[] = [], triangles: number[] = []
  const halfHeight = Math.tan(THREE.MathUtils.degToRad(PHOTO_FOV / 2)), halfWidth = halfHeight * aspect
  const depthAt = (x: number, y: number) => {
    const column = Math.min(columns - 1, Math.floor(x * columns)), row = Math.min(rows - 1, Math.floor(y * rows)), fx = x * columns - column, fy = y * rows - row
    const read = (c: number, r: number) => depth[r * (columns + 1) + c]! / 65535
    return THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(read(column, row), read(column + 1, row), fx),
      THREE.MathUtils.lerp(read(column, row + 1), read(column + 1, row + 1), fx), fy)
  }
  const across = Math.max(2, Math.round((right - left) * columns)), down = Math.max(2, Math.round((bottom - top) * rows))
  for (let row = 0; row <= down; row++) {
    for (let column = 0; column <= across; column++) {
      const u = column / across, v = row / down, x = THREE.MathUtils.lerp(left, right, u), y = THREE.MathUtils.lerp(top, bottom, v)
      // the measured depth is inverse distance, as in a stereo pair
      const distance = 1 / THREE.MathUtils.lerp(1 / FARTHEST, 1 / NEAREST, depthAt(x, y))
      position.push((x * 2 - 1) * halfWidth * distance, (1 - y * 2) * halfHeight * distance, -distance)
      uv.push(u, 1 - v)
      distances.push(distance)
      if (row === down || column === across) continue
      const corner = row * (across + 1) + column, below = corner + across + 1
      triangles.push(corner, below, corner + 1, corner + 1, below, below + 1)
    }
  }
  return new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
    .setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    .setAttribute('distance', new THREE.Float32BufferAttribute(distances, 1))
    .setIndex(triangles)
}
