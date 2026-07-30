import * as THREE from 'three'

interface CameraKeyframe {
  position: THREE.Vector3
  target: THREE.Vector3
}

const keyframes: CameraKeyframe[] = [
  { position: new THREE.Vector3(0, 2, 12), target: new THREE.Vector3(0, 0, 0) },
  { position: new THREE.Vector3(0, 1, 8), target: new THREE.Vector3(0, 0, 0) },
  { position: new THREE.Vector3(3, 2, 6), target: new THREE.Vector3(0, 0, 0) },
  { position: new THREE.Vector3(0, 0, 4), target: new THREE.Vector3(0, 0.5, 0) },
  { position: new THREE.Vector3(0, 3, 7), target: new THREE.Vector3(0, 0, 0) },
  { position: new THREE.Vector3(0, 1, 5), target: new THREE.Vector3(0, 0, 0) },
  { position: new THREE.Vector3(4, 1, 6), target: new THREE.Vector3(0, 0, 0) },
  { position: new THREE.Vector3(0, 2, 10), target: new THREE.Vector3(0, 0, 0) },
  { position: new THREE.Vector3(0, 1, 8), target: new THREE.Vector3(0, 0, 0) },
]

const sceneBoundaries = [
  0, 0.12, 0.28, 0.40, 0.55, 0.68, 0.80, 0.90, 1,
]

export function getCameraPosition(progress: number): CameraKeyframe {
  const clamped = Math.max(0, Math.min(1, progress))
  let segment = 0
  for (let i = 0; i < sceneBoundaries.length - 1; i++) {
    if (clamped >= sceneBoundaries[i] && clamped <= sceneBoundaries[i + 1]) {
      segment = i
      break
    }
  }

  const startBoundary = sceneBoundaries[segment]
  const endBoundary = sceneBoundaries[segment + 1]
  const localProgress = (clamped - startBoundary) / (endBoundary - startBoundary)

  const start = keyframes[segment]
  const end = keyframes[Math.min(segment + 1, keyframes.length - 1)]

  return {
    position: new THREE.Vector3().lerpVectors(start.position, end.position, localProgress),
    target: new THREE.Vector3().lerpVectors(start.target, end.target, localProgress),
  }
}
