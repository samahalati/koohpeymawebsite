import { MathUtils } from 'three'

/** How far the edge of the product stays from the edge of the frame: this share of the frame is used. */
const FILL = 0.92
/** From slightly above to level with the product, in radians from straight up. */
const HEIGHTS = [1, 1.27, 1.6]

/**
 * How far a camera has to stand from the centre of a box to keep all of it in view while it turns.
 * Every corner travels around a circle, so what counts is that circle as the camera sees it.
 */
export function distanceToFit({ x, y, z }: { x: number, y: number, z: number }, fov: number, aspect: number) {
  const up = Math.tan(MathUtils.degToRad(fov / 2)) * FILL, side = up * aspect, radius = Math.hypot(x, z) / 2
  let distance = 0
  for (const height of HEIGHTS) {
    for (let step = 0; step < 48; step++) {
      const angle = step / 48 * 2 * Math.PI, across = radius * Math.sin(angle), towards = radius * Math.cos(angle)
      for (const level of [-y / 2, y / 2]) {
        const near = towards * Math.sin(height) + level * Math.cos(height), rise = level * Math.sin(height) - towards * Math.cos(height)
        distance = Math.max(distance, near + Math.abs(across) / side, near + Math.abs(rise) / up)
      }
    }
  }
  return distance
}
