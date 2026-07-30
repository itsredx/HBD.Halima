import { useRef, useMemo, memo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const FLOWER_COLORS = ['#ff69b4', '#ff9999', '#ffcc99', '#ff99cc', '#ffb6c1', '#fff0f5']

function Petal({ index, total }: { index: number; total: number }) {
  const angle = (index / total) * Math.PI * 2
  return (
    <mesh position={[Math.sin(angle) * 0.1, 0, Math.cos(angle) * 0.1]} rotation={[0, -angle, Math.PI * 0.3]}>
      <planeGeometry args={[0.08, 0.12]} />
      <meshPhysicalMaterial color="#ff69b4" roughness={0.5} side={THREE.DoubleSide} transparent opacity={0.9} />
    </mesh>
  )
}

function SingleFlower({ position, color, scale = 1, wind }: { position: [number, number, number]; color: string; scale?: number; wind: number }) {
  const groupRef = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (!groupRef.current) return
    groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.8 + position[0] * 2) * 0.05 * wind
    groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.6 + position[2] * 2) * 0.03 * wind
  })
  return (
    <group ref={groupRef} position={position} scale={scale}>
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.01, 0.02, 0.15, 6]} />
        <meshPhysicalMaterial color="#4a7c59" roughness={0.8} />
      </mesh>
      {Array.from({ length: 6 }).map((_, i) => <Petal key={i} index={i} total={6} />)}
      <mesh position={[0, 0.03, 0]}>
        <sphereGeometry args={[0.03, 6, 6]} />
        <meshPhysicalMaterial color={color} roughness={0.3} metalness={0.1} />
      </mesh>
    </group>
  )
}

function Flowers({ wind = 1 }: { wind?: number }) {
  const flowers = useMemo(() => {
    return Array.from({ length: 20 }, () => ({
      position: [
        Math.cos(Math.random() * Math.PI * 2) * (0.3 + Math.random() * 3),
        -0.8 + Math.random() * 0.3,
        Math.sin(Math.random() * Math.PI * 2) * (0.3 + Math.random() * 3),
      ] as [number, number, number],
      color: FLOWER_COLORS[Math.floor(Math.random() * FLOWER_COLORS.length)],
      scale: 0.5 + Math.random() * 0.8,
    }))
  }, [])

  return (
    <group>
      {flowers.map((f, i) => <SingleFlower key={i} {...f} wind={wind} />)}
    </group>
  )
}

export default memo(Flowers)
