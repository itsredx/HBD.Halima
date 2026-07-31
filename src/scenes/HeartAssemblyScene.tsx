import { useRef, memo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useScrollStore } from '../store/scrollStore'
import Heart from '../components/Heart'
import Particles from '../components/Particles'

// ── Heart Assembly Scene ────────────────────────────────────────────────
function HeartAssemblyScene() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(() => {
    const progress = useScrollStore.getState().progress
    if (!groupRef.current) return
    groupRef.current.visible = progress >= 0.08 && progress <= 0.28
  })

  return (
    <group ref={groupRef}>
      <Heart scene="assembly" />
      <Particles color="#ff69b4" size={0.02} speed={0.1} />
    </group>
  )
}

export default memo(HeartAssemblyScene)

