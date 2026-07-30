import { useRef, memo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useScrollStore } from '../store/scrollStore'
import { sceneProgress, smoothstep } from '../utils/transitions'
import Flowers from '../components/Flowers'
import Balloons from '../components/Balloons'
import Particles from '../components/Particles'

function Butterfly({ position, delay = 0 }: { position: [number, number, number]; delay?: number }) {
  const groupRef = useRef<THREE.Group>(null)
  const leftWingRef = useRef<THREE.Mesh>(null)
  const rightWingRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime + delay
    groupRef.current.position.x = position[0] + Math.sin(t * 0.5) * 0.5
    groupRef.current.position.y = position[1] + Math.sin(t * 0.7) * 0.3
    groupRef.current.position.z = position[2] + Math.cos(t * 0.4) * 0.5
    groupRef.current.rotation.y = Math.sin(t * 0.3) * 0.5
    if (leftWingRef.current) leftWingRef.current.rotation.z = Math.sin(t * 8) * 0.5 + 0.3
    if (rightWingRef.current) rightWingRef.current.rotation.z = -Math.sin(t * 8) * 0.5 - 0.3
  })

  return (
    <group ref={groupRef} position={position}>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.005, 0.01, 0.04, 4]} />
        <meshPhysicalMaterial color="#333" />
      </mesh>
      <mesh ref={leftWingRef} position={[-0.02, 0.005, 0]} rotation={[0, 0, 0.3]}>
        <planeGeometry args={[0.06, 0.04]} />
        <meshPhysicalMaterial color="#ff99cc" roughness={0.3} side={THREE.DoubleSide} transparent opacity={0.8} />
      </mesh>
      <mesh ref={rightWingRef} position={[0.02, 0.005, 0]} rotation={[0, 0, -0.3]}>
        <planeGeometry args={[0.06, 0.04]} />
        <meshPhysicalMaterial color="#ff99cc" roughness={0.3} side={THREE.DoubleSide} transparent opacity={0.8} />
      </mesh>
    </group>
  )
}

function GardenScene() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(() => {
    const progress = useScrollStore.getState().progress
    const localProgress = sceneProgress(progress, 0.40, 0.55)
    const visible = progress >= 0.35 && progress <= 0.60
    if (!groupRef.current) return
    groupRef.current.visible = visible
    if (!visible) return
    const eased = smoothstep(localProgress)
    groupRef.current.scale.setScalar(eased)
  })

  return (
    <group ref={groupRef} scale={0}>
      <Flowers wind={1.5} />
      <Balloons count={8} />
      <Butterfly position={[-1, 0.5, 0]} delay={0} />
      <Butterfly position={[1.2, 1, -0.5]} delay={2} />
      <Butterfly position={[-0.8, 1.5, 1]} delay={4} />
      <Particles color="#99ffcc" size={0.015} speed={0.15} />
      <mesh position={[0, 0.5, -3]}>
        <sphereGeometry args={[2, 12, 12]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.05} roughness={0} />
      </mesh>
    </group>
  )
}

export default memo(GardenScene)
