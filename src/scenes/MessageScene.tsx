import { useRef, memo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useScrollStore } from '../store/scrollStore'
import { sceneProgress, smoothstep } from '../utils/transitions'
import Envelope3D from '../components/Envelope3D'

// ── Message Scene (3D Envelope Section) ──────────────────────────────────
function MessageScene() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(() => {
    const progress = useScrollStore.getState().progress
    // Envelope is visible strictly after Cake vanishes (0.66 to 0.88)
    const visible = progress >= 0.66 && progress <= 0.88
    if (!groupRef.current) return

    groupRef.current.visible = visible
    if (!visible) return

    // Longer local scene progress for envelope unfolding (0.66 to 0.86)
    const localProg = sceneProgress(progress, 0.66, 0.86)

    // Entrance scale & positioning
    if (localProg < 0.15) {
      const entryProgress = localProg / 0.15
      groupRef.current.scale.setScalar(smoothstep(entryProgress))
    } else {
      groupRef.current.scale.setScalar(1)
    }
  })

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <Envelope3D progress={sceneProgress(useScrollStore.getState().progress, 0.66, 0.86)} />
    </group>
  )
}

export default memo(MessageScene)

