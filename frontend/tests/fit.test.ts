import { PerspectiveCamera, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { distanceToFit } from '~/three/fit'

/** Farthest that any corner of the box gets from the middle of the picture while the camera goes around; 1 is the edge. */
function reach(size: Vector3, aspect: number) {
  const camera = new PerspectiveCamera(24, aspect, 0.01, 200), distance = distanceToFit(size, 24, aspect)
  let most = 0
  for (let turn = 0; turn < 90; turn++) for (const height of [1.05, 1.27, 1.55]) {
    camera.position.setFromSphericalCoords(distance, height, turn / 90 * 2 * Math.PI)
    camera.lookAt(0, 0, 0)
    camera.updateMatrixWorld()
    for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) {
      const corner = new Vector3(x, y, z).multiply(size).project(camera)
      most = Math.max(most, Math.abs(corner.x), Math.abs(corner.y))
    }
  }
  return most
}

describe('the 3D view', () => {
  it.each([['a canopy', 3, 2.6, 3], ['a bottle', 0.08, 0.25, 0.08], ['a mat', 1.8, 0.02, 0.6]])('shows all of %s in a wide and in a narrow frame', (_, x, y, z) => {
    for (const aspect of [0.8, 1.2, 1.9]) {
      const most = reach(new Vector3(x, y, z), aspect)
      expect(most).toBeLessThanOrEqual(0.95)
      expect(most).toBeGreaterThan(0.8)
    }
  })
})
