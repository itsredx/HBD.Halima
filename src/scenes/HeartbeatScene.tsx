import { useRef, memo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useScrollStore } from '../store/scrollStore'
import Heart from '../components/Heart'
import Particles from '../components/Particles'

// ── Heartbeat Scene ──────────────────────────────────────────────────────
function HeartbeatScene() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(() => {
    const progress = useScrollStore.getState().progress
    if (!groupRef.current) return
    groupRef.current.visible = progress >= 0.28 && progress <= 0.42
  })

  return (
    <group ref={groupRef}>
      <Heart scene="beat" />
      <Particles color="#ff4488" size={0.03} speed={0.3} />
    </group>
  )
}

export default memo(HeartbeatScene)

