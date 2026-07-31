import { useRef, useMemo, useState, useCallback, memo } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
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
  id: number
  basePos: THREE.Vector3
  currentPos: THREE.Vector3
  vel: THREE.Vector3
  color: string
  speed: number
  offset: number
  scale: number
  swayFreq: number
  isFlyingAway: boolean
  flySpeed: number
  isPopped: boolean
}

interface SparkParticle {
  id: number
  position: THREE.Vector3
  velocity: THREE.Vector3
  color: THREE.Color
  size: number
  life: number
  maxLife: number
}

// ── Balloon Firework Particle Spark Burst System ────────────────────────
function BalloonSparkBurst({ particles }: { particles: SparkParticle[] }) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const geom = useMemo(() => new THREE.SphereGeometry(0.04, 8, 8), [])
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        roughness: 0.1,
        metalness: 0.2,
        emissiveIntensity: 2.0,
        transparent: true,
      }),
    [],
  )

  useFrame(() => {
    if (!meshRef.current) return
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]
      const progress = p.life / p.maxLife
      const scale = p.size * (1 - progress)

      dummy.position.copy(p.position)
      dummy.scale.setScalar(scale)
      dummy.updateMatrix()

      meshRef.current.setMatrixAt(i, dummy.matrix)
      meshRef.current.setColorAt(i, p.color)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true
  })

  return <instancedMesh ref={meshRef} args={[geom, mat, 400]} />
}

// ── Single Interactive Physics & Popping Balloon Component ──────────────
function SingleBalloon({
  data,
  onPop,
}: {
  data: BalloonData
  onPop: (pos: THREE.Vector3, color: string, id: number) => void
}) {
  const groupRef = useRef<THREE.Group>(null)
  const stringRef = useRef<THREE.Line>(null)
  const [hovered, setHovered] = useState(false)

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

  useFrame((state, delta) => {
    if (!groupRef.current || data.isPopped) return
    const t = state.clock.elapsedTime
    const dt = Math.min(delta, 0.05)

    // 1. Handle Flyaway or Floating Motion
    if (data.isFlyingAway) {
      data.currentPos.y += data.flySpeed * dt
      data.currentPos.x += Math.sin(t * 2 + data.offset) * dt * 0.8
      data.currentPos.z += Math.cos(t * 1.5 + data.offset) * dt * 0.5

      // Pop when reaching high altitude (~6.5 units)
      if (data.currentPos.y > 6.5) {
        onPop(data.currentPos.clone(), data.color, data.id)
      }
    } else {
      // Natural Buoyancy & Turbulence
      const targetY = data.basePos.y + Math.sin(t * data.speed + data.offset) * 0.4
      const targetX = data.basePos.x + Math.sin(t * data.swayFreq + data.offset) * 0.3
      const targetZ = data.basePos.z + Math.cos(t * (data.swayFreq * 0.8) + data.offset) * 0.3

      // Cursor Repulsion Force
      const pointer3D = new THREE.Vector3(state.pointer.x * 4, state.pointer.y * 3, 0)
      const dist = groupRef.current.position.distanceTo(pointer3D)

      if (dist < 1.8) {
        const pushForce = (1.8 - dist) * 0.8
        const pushDir = groupRef.current.position.clone().sub(pointer3D).normalize()
        data.vel.addScaledVector(pushDir, pushForce * dt * 10)
      }

      // Spring Physics
      const springForce = new THREE.Vector3(targetX, targetY, targetZ).sub(data.currentPos).multiplyScalar(1.5)
      data.vel.addScaledVector(springForce, dt)
      data.vel.multiplyScalar(0.92)
      data.currentPos.addScaledVector(data.vel, dt)
    }

    // Update group position
    groupRef.current.position.copy(data.currentPos)

    // Dynamic Tilt / Sway
    groupRef.current.rotation.z = Math.sin(t * 0.8 + data.offset) * 0.15 + data.vel.x * 0.2
    groupRef.current.rotation.x = Math.cos(t * 0.6 + data.offset) * 0.1 - data.vel.z * 0.2

    // Dynamic String Waving Motion
    if (stringRef.current) {
      const positions = stringRef.current.geometry.attributes.position
      for (let i = 0; i <= 10; i++) {
        const wave = Math.sin(t * 3 - i * 0.4 + data.offset) * (i * 0.008) + data.vel.x * i * 0.005
        positions.setX(i, wave)
      }
      positions.needsUpdate = true
    }
  })

  if (data.isPopped) return null

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (groupRef.current) {
      onPop(groupRef.current.position.clone(), data.color, data.id)
    }
  }

  const currentScale = data.scale * (hovered ? 1.2 : 1.0)

  return (
    <group
      ref={groupRef}
      position={data.basePos.toArray()}
      scale={currentScale}
      onPointerOver={() => {
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = 'auto'
      }}
      onPointerDown={handlePointerDown}
    >
      {/* Balloon Main Sphere */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.32, 24, 24]} />
        <meshPhysicalMaterial
          color={data.color}
          emissive={data.color}
          emissiveIntensity={hovered ? 0.6 : 0.2}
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
      <mesh position={[-0.08, 0.12, 0.24]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.7} />
      </mesh>

      {/* Balloon Bottom Knot */}
      <mesh position={[0, -0.33, 0]}>
        <coneGeometry args={[0.045, 0.08, 8]} />
        <meshPhysicalMaterial color={data.color} roughness={0.3} />
      </mesh>

      {/* Dynamic Wavy Ribbon String */}
      {/* @ts-ignore */}
      <line ref={stringRef} geometry={lineGeometry} position={[0, -0.36, 0]}>
        <lineBasicMaterial color="#ffffff" transparent opacity={0.75} linewidth={2} />
      </line>
    </group>
  )
}

// ── Main Balloons Cluster Component ─────────────────────────────────────
function Balloons({ count = 14 }: { count?: number }) {
  const groupRef = useRef<THREE.Group>(null)
  const [sparks, setSparks] = useState<SparkParticle[]>([])

  const balloonsRef = useRef<BalloonData[]>([])

  if (balloonsRef.current.length === 0) {
    balloonsRef.current = Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4
      const radius = 1.2 + Math.random() * 2.5
      const pos = new THREE.Vector3(
        Math.cos(angle) * radius,
        -0.8 + Math.random() * 2.2,
        Math.sin(angle) * radius,
      )

      return {
        id: i,
        basePos: pos.clone(),
        currentPos: pos.clone(),
        vel: new THREE.Vector3(0, 0, 0),
        color: COLORS[i % COLORS.length],
        speed: 0.4 + Math.random() * 0.4,
        offset: Math.random() * Math.PI * 2,
        scale: 0.85 + Math.random() * 0.35,
        swayFreq: 0.5 + Math.random() * 0.5,
        isFlyingAway: Math.random() > 0.5, // Flyaway balloons!
        flySpeed: 1.2 + Math.random() * 1.5,
        isPopped: false,
      }
    })
  }

  // Handle Balloon Popping & Firework Spark Burst
  const handlePop = useCallback((pos: THREE.Vector3, colorHex: string, id: number) => {
    const b = balloonsRef.current.find((item) => item.id === id)
    if (b) {
      b.isPopped = true
    }

    // Spawn 35 firework spark particles
    const newSparks: SparkParticle[] = []
    const baseColor = new THREE.Color(colorHex)

    for (let i = 0; i < 35; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const speed = 1.8 + Math.random() * 3.2
      const velocity = new THREE.Vector3(
        speed * Math.sin(phi) * Math.cos(theta),
        speed * Math.sin(phi) * Math.sin(theta) + 0.5,
        speed * Math.cos(phi),
      )

      newSparks.push({
        id: Date.now() + Math.random(),
        position: pos.clone(),
        velocity,
        color: baseColor.clone(),
        size: 0.06 + Math.random() * 0.05,
        life: 0,
        maxLife: 0.7 + Math.random() * 0.6,
      })
    }

    setSparks((prev) => [...prev.slice(-300), ...newSparks])

    // Respawn popped balloon after 2.5 seconds floating back up from bottom
    setTimeout(() => {
      if (b) {
        b.isPopped = false
        const angle = Math.random() * Math.PI * 2
        const radius = 1.2 + Math.random() * 2.2
        b.basePos.set(Math.cos(angle) * radius, -3.0, Math.sin(angle) * radius)
        b.currentPos.copy(b.basePos)
        b.vel.set(0, 0, 0)
        b.isFlyingAway = Math.random() > 0.4
      }
    }, 2500)
  }, [])

  // Animate Firework Sparks
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    setSparks((prev) => {
      if (prev.length === 0) return prev
      return prev
        .map((p) => {
          p.life += dt
          p.position.addScaledVector(p.velocity, dt)
          p.velocity.y -= 2.5 * dt // Gravity effect on sparks
          return p
        })
        .filter((p) => p.life < p.maxLife)
    })
  })

  return (
    <group ref={groupRef}>
      {balloonsRef.current.map((b) => (
        <SingleBalloon key={b.id} data={b} onPop={handlePop} />
      ))}
      <BalloonSparkBurst particles={sparks} />
    </group>
  )
}

export default memo(Balloons)


