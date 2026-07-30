import { useRef, memo, Suspense } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'
import { useScrollStore } from '../store/scrollStore'
import { sceneProgress, smoothstep } from '../utils/transitions'
import Heart from '../components/Heart'
import Fireworks from '../components/Fireworks'
import Particles from '../components/Particles'

function Lantern({ position, delay = 0 }: { position: [number, number, number]; delay?: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime + delay
    ref.current.position.y += Math.sin(t * 0.3) * 0.001
    ref.current.position.x += Math.sin(t * 0.2) * 0.001
    ref.current.rotation.y = Math.sin(t * 0.1) * 0.1
  })
  return (
    <group ref={ref} position={position}>
      <mesh>
        <sphereGeometry args={[0.08, 6, 6]} />
        <meshPhysicalMaterial color="#ffcc44" emissive="#ff6600" emissiveIntensity={1} transparent opacity={0.8} />
      </mesh>
      <mesh position={[0, -0.1, 0]}>
        <planeGeometry args={[0.002, 0.08]} />
        <meshPhysicalMaterial color="#888" />
      </mesh>
    </group>
  )
}

function EndingScene() {
  const groupRef = useRef<THREE.Group>(null)
  const textRef = useRef<any>(null)

  useFrame(() => {
    const progress = useScrollStore.getState().progress
    const visible = progress >= 0.85
    if (!groupRef.current) return
    groupRef.current.visible = visible
    if (!visible) return

    const localProgress = sceneProgress(progress, 0.90, 1)
    const eased = smoothstep(localProgress)

    if (textRef.current) {
      const textOpacity = Math.max(0, Math.min(1, (eased - 0.5) * 3))
      textRef.current.opacity = textOpacity
      textRef.current.position.y = -0.5 + (1 - textOpacity) * 0.5
    }
  })

  return (
    <group ref={groupRef}>
      <Heart scene="finale" />
      <Fireworks active={true} count={8} />
      <Particles color="#ffcc00" size={0.025} speed={0.4} />
      {Array.from({ length: 10 }).map((_, i) => (
        <Lantern key={i} position={[(Math.random() - 0.5) * 6, -2 + Math.random() * 4, (Math.random() - 0.5) * 6]} delay={i * 0.5} />
      ))}
      <Suspense fallback={null}>
        <Text ref={textRef} position={[0, -0.5, 0]} fontSize={0.2} color="#ffcc44" anchorX="center" anchorY="middle">
          Make a wish ✨
        </Text>
      </Suspense>
    </group>
  )
}

export default memo(EndingScene)
