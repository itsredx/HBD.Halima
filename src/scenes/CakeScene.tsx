import { useRef, memo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useScrollStore } from '../store/scrollStore'
import { sceneProgress, smoothstep } from '../utils/transitions'
import Cake from '../components/Cake'
import Confetti from '../components/Confetti'

function CakeScene() {
  const groupRef = useRef<THREE.Group>(null)
  const confettiFired = useRef(false)

  useFrame((state) => {
    const progress = useScrollStore.getState().progress
    const localProgress = sceneProgress(progress, 0.55, 0.68)
    const visible = progress >= 0.50 && progress <= 0.73
    if (!groupRef.current) return
    groupRef.current.visible = visible
    if (!visible) return

    const eased = smoothstep(localProgress)
    const riseProgress = Math.min(1, eased * 2)
    groupRef.current.position.y = -2 + riseProgress * 2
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
