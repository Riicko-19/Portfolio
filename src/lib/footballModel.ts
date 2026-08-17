import type * as THREE from 'three'

/**
 * The match-ball model used by the cursor.
 *
 * The texture is a UV atlas of the ball's panels, not a sphere map, so it only
 * makes sense on this model's own UVs. That is why the geometry has to be
 * loaded rather than swapping the map onto a generated sphere.
 *
 * Only the base colour map is shipped. The source set also included 4096px
 * metallic and 3840px roughness maps, which are indistinguishable from
 * constants on a ball drawn at 38px, and would have cost more than everything
 * else on the page put together.
 */

const OBJ_URL = `${import.meta.env.BASE_URL}models/football.obj`
const MAP_URL = `${import.meta.env.BASE_URL}models/football-base.jpg`

/** Matches the radius of the generated sphere it replaces. */
const TARGET_RADIUS = 1.18

/** Give up and use the generated ball rather than delay the intro past this. */
const LOAD_BUDGET_MS = 1500

export interface FootballAsset {
  geometry: THREE.BufferGeometry
  map: THREE.Texture
}

function loadGeometry(): Promise<THREE.BufferGeometry> {
  return import('three/examples/jsm/loaders/OBJLoader.js').then(
    ({ OBJLoader }) =>
      new Promise<THREE.BufferGeometry>((resolve, reject) => {
        new OBJLoader().load(
          OBJ_URL,
          (group) => {
            let found: THREE.BufferGeometry | null = null
            group.traverse((child) => {
              const mesh = child as THREE.Mesh
              if (!found && mesh.isMesh) found = mesh.geometry as THREE.BufferGeometry
            })
            if (!found) {
              reject(new Error('no mesh in OBJ'))
              return
            }

            const geometry = found as THREE.BufferGeometry
            // The export is offset from the origin and a shade over 1.24 in
            // radius; recentre and rescale so it drops straight into the place
            // the generated sphere occupied.
            geometry.center()
            geometry.computeBoundingSphere()
            const radius = geometry.boundingSphere?.radius ?? TARGET_RADIUS
            geometry.scale(
              TARGET_RADIUS / radius,
              TARGET_RADIUS / radius,
              TARGET_RADIUS / radius,
            )
            // The export carries its own normals; recomputing them would flatten
            // the shading the panels were authored with.
            resolve(geometry)
          },
          undefined,
          reject,
        )
      }),
  )
}

function loadTexture(three: typeof THREE): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    new three.TextureLoader().load(
      MAP_URL,
      (texture) => {
        texture.colorSpace = three.SRGBColorSpace
        texture.anisotropy = 4
        // flipY is left at its default of true. OBJ stores UVs the OpenGL way
        // up, which is what that default is for; forcing it to false is the
        // glTF convention and scrambles the panels here.
        resolve(texture)
      },
      undefined,
      reject,
    )
  })
}

/**
 * Resolves to the model, or to null if it is unavailable or simply slow. The
 * cursor always has the generated ball to fall back on, so a failure here is
 * cosmetic rather than something the user ever sees break.
 */
export async function loadFootball(three: typeof THREE): Promise<FootballAsset | null> {
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), LOAD_BUDGET_MS))

  const asset = Promise.all([loadGeometry(), loadTexture(three)])
    .then(([geometry, map]) => ({ geometry, map }))
    .catch(() => null)

  return Promise.race([asset, timeout])
}
