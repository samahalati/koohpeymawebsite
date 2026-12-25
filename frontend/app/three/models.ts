import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { assetUrl, localFile } from '~/utils/assets'

interface VariantMapping { material: number, variants: number[] }
export interface LoadedModel {
  object: THREE.Object3D
  variants: string[]
  useVariant: (index: number) => Promise<void>
}

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
/** Read pictures through <img> instead of fetch, which strict content security policies refuse for blobs. */
loader.register((parser) => {
  parser.textureLoader = new THREE.TextureLoader(parser.options.manager)
  return { name: 'textures-from-images' }
})

/** Load a GLB and give it a height of one, standing on the ground at the origin. */
export async function loadModel(path: string): Promise<LoadedModel> {
  // a file from this computer is parsed directly, because strict content security policies refuse to fetch it
  const local = localFile(path)
  const gltf = await (local ? loader.parseAsync(await local.arrayBuffer(), '') : loader.loadAsync(assetUrl(path)))
  const box = new THREE.Box3().setFromObject(gltf.scene), size = box.getSize(new THREE.Vector3()), centre = box.getCenter(new THREE.Vector3())
  gltf.scene.position.sub(new THREE.Vector3(centre.x, box.min.y, centre.z))
  const inner = new THREE.Group().add(gltf.scene)
  inner.scale.setScalar(1 / Math.max(size.x, size.y, size.z))

  const extension = 'KHR_materials_variants'
  const variants: string[] = (gltf.userData.gltfExtensions?.[extension]?.variants ?? []).map((variant: { name: string }) => variant.name)
  const useVariant = async (index: number) => {
    const swaps: Promise<void>[] = []
    gltf.scene.traverse((node) => {
      const mappings: VariantMapping[] | undefined = node.userData.gltfExtensions?.[extension]?.mappings
      const mapping = mappings?.find(each => each.variants.includes(index))
      if (!mapping) return
      swaps.push(gltf.parser.getDependency('material', mapping.material).then((material) => {
        ;(node as THREE.Mesh).material = material
      }))
    })
    await Promise.all(swaps)
  }
  return { object: new THREE.Group().add(inner), variants, useVariant }
}
