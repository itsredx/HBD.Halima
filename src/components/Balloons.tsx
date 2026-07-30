import { useRef, useMemo, memo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// ── Colors Palette ──────────────────────────────────────────────────────
const COLORS = [
  '#ff4d88', // Vibrant Rose Pink
  '#ff9933', // Soft Coral Gold
  '#33a6ff', // Bright Sky Blue
  '#9955ff', // Purple Violet
  '#22cc88', // Emerald Mint
  '#ffcc00', // Warm Yellow
  '#ff66cc', // Bubblegum Pink
]

interface BalloonData {
  basePos: THREE.Vector3
  currentPos: THREE.Vector3
  vel: THREE.Vector3
  color: string
  speed: number
  offset: number
  scale: number
  swayFreq: number
}

// ── Single Interactive Physics Balloon ──────────────────────────────────
function SingleBalloon({ data }: { data: BalloonData }) {
  const groupRef = useRef<THREE.Group>(null)
  const stringRef = useRef<THREE.Line>(null)

  // Generate dynamic string geometry points
  const stringPoints = useMemo(() => {
    const points: THREE.Vector3[] = []
    const segments = 10
    for (let i = 0; i <= segments; i++) {
      points.push(new THREE.Vector3(0, -(i * 0.05), 0))
    }
    return points
  }, [])

  const lineGeometry = useMemo(() => {
    return new THREE.BufferGeometry().setFromPoints(stringPoints)
  }, [stringPoints])

  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime
    const dt = 0.016 // frame delta estimate

    // 1. Natural Buoyancy & Turbulence
    const targetY = data.basePos.y + Math.sin(t * data.speed + data.offset) * 0.4
    const targetX = data.basePos.x + Math.sin(t * data.swayFreq + data.offset) * 0.3
    const targetZ = data.basePos.z + Math.cos(t * (data.swayFreq * 0.8) + data.offset) * 0.3

    // 2. Cursor Interactive Repulsion
    const pointer3D = new THREE.Vector3(state.pointer.x * 4, state.pointer.y * 3, 0)
    const dist = groupRef.current.position.distanceTo(pointer3D)
    
    if (dist < 1.8) {
      const pushForce = (1.8 - dist) * 0.8
      const pushDir = groupRef.current.position.clone().sub(pointer3D).normalize()
      data.vel.addScaledVector(pushDir, pushForce * dt * 10)
    }

    // 3. Spring Physics towards floating target position
    const springForce = new THREE.Vector3(targetX, targetY, targetZ).sub(data.currentPos).multiplyScalar(1.5)
    data.vel.addScaledVector(springForce, dt)
    data.vel.multiplyScalar(0.92) // Friction / Damping
    data.currentPos.addScaledVector(data.vel, dt)

    // Update group position
    groupRef.current.position.copy(data.currentPos)

    // Dynamic Tilt / Sway based on velocity and sway
    groupRef.current.rotation.z = Math.sin(t * 0.8 + data.offset) * 0.15 + data.vel.x * 0.2
    groupRef.current.rotation.x = Math.cos(t * 0.6 + data.offset) * 0.1 - data.vel.z * 0.2

    // 4. Dynamic String Waving Motion
    if (stringRef.current) {
      const positions = stringRef.current.geometry.attributes.position
      for (let i = 0; i <= 10; i++) {
        const wave = Math.sin(t * 3 - i * 0.4 + data.offset) * (i * 0.008) + (data.vel.x * i * 0.005)
        positions.setX(i, wave)
      }
      positions.needsUpdate = true
    }
  })

  return (
    <group ref={groupRef} position={data.basePos.toArray()} scale={data.scale}>
      {/* Balloon Main Sphere */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.3, 24, 24]} />
        <meshPhysicalMaterial
          color={data.color}
          roughness={0.15}
          metalness={0.1}
          clearcoat={1.0}
          clearcoatRoughness={0.1}
          transmission={0.2}
          transparent
          opacity={0.92}
        />
      </mesh>

      {/* Glossy Specular Reflection Highlight */}
      <mesh position={[-0.08, 0.12, 0.22]}>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.6} />
      </mesh>

      {/* Balloon Bottom Knot */}
      <mesh position={[0, -0.31, 0]}>
        <coneGeometry args={[0.04, 0.07, 8]} />
        <meshPhysicalMaterial color={data.color} roughness={0.3} />
      </mesh>

      {/* Dynamic Wavy Ribbon String */}
      {/* @ts-ignore */}
      <line ref={stringRef} geometry={lineGeometry} position={[0, -0.34, 0]}>
        <lineBasicMaterial color="#ffffff" transparent opacity={0.7} linewidth={2} />
      </line>
    </group>
  )
}

// ── Main Balloons Cluster Component ─────────────────────────────────────
function Balloons({ count = 10 }: { count?: number }) {
  const groupRef = useRef<THREE.Group>(null)

  const balloons = useMemo<BalloonData[]>(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4
      const radius = 1.2 + Math.random() * 2.2
      const pos = new THREE.Vector3(
        Math.cos(angle) * radius,
        -0.8 + Math.random() * 2.2,
        Math.sin(angle) * radius,
      )

      return {
        basePos: pos.clone(),
        currentPos: pos.clone(),
        vel: new THREE.Vector3(0, 0, 0),
        color: COLORS[i % COLORS.length],
        speed: 0.4 + Math.random() * 0.4,
        offset: Math.random() * Math.PI * 2,
        scale: 0.85 + Math.random() * 0.35,
        swayFreq: 0.5 + Math.random() * 0.5,
      }
    })
  }, [count])

  return (
    <group ref={groupRef}>
      {balloons.map((b, i) => (
        <SingleBalloon key={i} data={b} />
      ))}
    </group>
  )
}

export default memo(Balloons)

