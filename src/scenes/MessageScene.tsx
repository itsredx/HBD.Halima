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
    const visible = progress >= 0.65 && progress <= 0.88
    if (!groupRef.current) return

    groupRef.current.visible = visible
    if (!visible) return

    // Calculate local scene progress for envelope unfolding (0.68 to 0.85)
    const localProg = sceneProgress(progress, 0.68, 0.85)
    const eased = smoothstep(localProg)

    // Entrance scale & positioning
    if (localProg < 0.2) {
      const entryProgress = localProg / 0.2
      groupRef.current.scale.setScalar(smoothstep(entryProgress))
    } else {
      groupRef.current.scale.setScalar(1)
    }
  })

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <Envelope3D progress={sceneProgress(useScrollStore.getState().progress, 0.68, 0.85)} />
    </group>
  )
}

export default memo(MessageScene)
