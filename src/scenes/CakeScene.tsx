import { useRef, memo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useScrollStore } from '../store/scrollStore'
import { sceneProgress, smoothstep } from '../utils/transitions'
import Cake from '../components/Cake'
import Confetti from '../components/Confetti'

// ── Cake Scene ──────────────────────────────────────────────────────────
function CakeScene() {
  const groupRef = useRef<THREE.Group>(null)
  const confettiFired = useRef(false)

  useFrame((state) => {
    const progress = useScrollStore.getState().progress
    const localProgress = sceneProgress(progress, 0.54, 0.64)
    // Strictly hide CakeScene by 0.66 so it never overlaps with Envelope (starts at 0.66)
    const visible = progress >= 0.48 && progress <= 0.66
    if (!groupRef.current) return

    groupRef.current.visible = visible
    if (!visible) return

    const eased = smoothstep(localProgress)
    const riseProgress = Math.min(1, eased * 2)

    // Exit transition sinking cake down cleanly as progress reaches 0.63-0.66
    let exitOffset = 0
    if (progress > 0.63) {
      const exitRatio = (progress - 0.63) / 0.03
      exitOffset = -(smoothstep(exitRatio) * 3)
    }

    groupRef.current.position.y = -2 + riseProgress * 2 + exitOffset
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.1

    if (riseProgress > 0.5) {
      groupRef.current.position.y += Math.sin(state.clock.elapsedTime * 0.5) * 0.02
    }

    if (eased > 0.5 && !confettiFired.current) {
      confettiFired.current = true
    }
  })

  return (
    <group ref={groupRef} position={[0, -2, 0]}>
      <Cake />
      <Confetti active={confettiFired.current} count={100} />
    </group>
  )
}

export default memo(CakeScene)

