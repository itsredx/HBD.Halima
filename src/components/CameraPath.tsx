import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useScrollStore } from '../store/scrollStore'
import { getCameraPosition } from '../utils/cameraPath'
import { sceneProgress } from '../utils/transitions'

export default function CameraPath() {
  const { camera } = useThree()
  const currentPos = useRef(new THREE.Vector3(0, 2, 12))
  const currentTarget = useRef(new THREE.Vector3())

  useFrame((state) => {
    const progress = useScrollStore.getState().progress
    const { position, target } = getCameraPosition(progress)

    currentPos.current.lerp(position, 0.08)
    currentTarget.current.lerp(target, 0.08)

    camera.position.copy(currentPos.current)
    camera.lookAt(currentTarget.current)

    const beatProgress = sceneProgress(progress, 0.28, 0.40)
    if (beatProgress > 0 && beatProgress < 1) {
      const shake = Math.sin(state.clock.elapsedTime * 60) * 0.005 * Math.sin(beatProgress * Math.PI)
      camera.position.x += shake
      camera.position.y += shake * 0.5
    }
  })

  return null
}
