import { useRef, useMemo, useState, useEffect, memo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const COLORS = ['#ff69b4', '#ffcc00', '#66ccff', '#ff4444', '#44ff66', '#ff44ff', '#ffffff']

function Explosion({ position, color }: { position: THREE.Vector3; color: string }) {
  const count = 60
  const pointsRef = useRef<THREE.Points>(null)
  const lifeRef = useRef(1)

  const [positions, velocities, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const vel = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const c = new THREE.Color(color)
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const speed = 1 + Math.random() * 3
      pos[i * 3] = position.x
      pos[i * 3 + 1] = position.y
      pos[i * 3 + 2] = position.z
      vel[i * 3] = Math.sin(phi) * Math.cos(theta) * speed
      vel[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed
      vel[i * 3 + 2] = Math.cos(phi) * speed
      col[i * 3] = c.r * (0.5 + Math.random() * 0.5)
      col[i * 3 + 1] = c.g * (0.5 + Math.random() * 0.5)
      col[i * 3 + 2] = c.b * (0.5 + Math.random() * 0.5)
    }
    return [pos, vel, col]
  }, [position, color])

  const velRef = useRef(velocities)

  useFrame((_state, delta) => {
    if (!pointsRef.current) return
    lifeRef.current -= delta * 0.5
    if (lifeRef.current <= 0) { pointsRef.current.visible = false; return }

    const pos = pointsRef.current.geometry.attributes.position.array as Float32Array
    const vel = velRef.current
    for (let i = 0; i < count; i++) {
      vel[i * 3] *= 0.98
      vel[i * 3 + 1] -= 1 * delta
      vel[i * 3 + 2] *= 0.98
      pos[i * 3] += vel[i * 3] * delta
      pos[i * 3 + 1] += vel[i * 3 + 1] * delta
      pos[i * 3 + 2] += vel[i * 3 + 2] * delta
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true
    const mat = pointsRef.current.material as THREE.PointsMaterial
    mat.opacity = lifeRef.current
    mat.size = 0.05 * lifeRef.current
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} itemSize={3} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} count={count} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.05} vertexColors transparent opacity={1} blending={THREE.AdditiveBlending} depthWrite={false} sizeAttenuation />
    </points>
  )
}

function Fireworks({ active = false, count = 5 }: { active?: boolean; count?: number }) {
  const [explosions, setExplosions] = useState<{ id: number; position: THREE.Vector3; color: string }[]>([])

  useEffect(() => {
    if (!active) { setExplosions([]); return }
    const interval = setInterval(() => {
      setExplosions((prev) => {
        const next = [...prev, {
          id: Date.now() + Math.random(),
          position: new THREE.Vector3((Math.random() - 0.5) * 8, Math.random() * 3 + 1, (Math.random() - 0.5) * 8),
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        }]
        return next.length > count * 2 ? next.slice(1) : next
      })
    }, 400 + Math.random() * 600)
    return () => clearInterval(interval)
  }, [active, count])

  if (!active) return null
  return (
    <group>
      {explosions.map((exp) => <Explosion key={exp.id} position={exp.position} color={exp.color} />)}
    </group>
  )
}

export default memo(Fireworks)
