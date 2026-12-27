import { PerspectiveCamera, Raycaster, Scene, Vector2, WebGLRenderer } from 'three'
import { createForms } from './forms'

// Keep the GPU dependency out of the document, fallback and no-WebGL paths.
export function createRenderer(canvas, context, small, request) {
  const camera = new PerspectiveCamera(36.21, 1, 0.1, 35)
  camera.position.z = 11.85
  const scene = new Scene()
  const pointer = new Vector2()
  const ray = new Raycaster()
  const gpu = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  let model
  try {
    model = createForms(small ? 120 : 168, request)
    scene.add(model.mesh)
  } catch (err) {
    gpu.dispose()
    throw err
  }
  return {
    size(side) {
      if (side && side !== canvas.width) gpu.setSize(side, side, false)
    },
    paint(...args) {
      const moving = model.update(...args)
      gpu.render(scene, camera)
      return moving
    },
    hit(x, y) {
      pointer.set(x * 2 - 1, 1 - y * 2)
      ray.setFromCamera(pointer, camera)
      model.mesh.boundingSphere = null
      const found = ray.intersectObject(model.mesh, false)[0]
      return found ? (model.hit(found.instanceId) ?? 0) : -1
    },
    dispose() {
      model.dispose()
      gpu.dispose()
    },
  }
}
