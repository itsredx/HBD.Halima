import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const PARTICLE_COUNT = 2000

export default function Particles({ color = '#ff69b4', size = 0.03, speed = 0.2 }) {
  const pointsRef = useRef<THREE.Points>(null)

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3)
    const col = new Float32Array(PARTICLE_COUNT * 3)
    const c = new THREE.Color(color)

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const radius = 2 + Math.random() * 8
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = (Math.random() - 0.5) * 6
      pos[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)
      const brightness = 0.5 + Math.random() * 0.5
      col[i * 3] = c.r * brightness
      col[i * 3 + 1] = c.g * brightness
      col[i * 3 + 2] = c.b * brightness
    }
    return [pos, col]
  }, [color])

  useFrame((state) => {
    if (!pointsRef.current) return
    const geo = pointsRef.current.geometry
    const pos = geo.attributes.position.array as Float32Array
    const t = state.clock.elapsedTime * speed

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx = i * 3
      pos[idx] += Math.sin(t + i * 0.01) * 0.0005
      pos[idx + 1] += Math.cos(t * 0.7 + i * 0.013) * 0.0005
      pos[idx + 2] += Math.sin(t * 0.5 + i * 0.007) * 0.0005

      if (Math.abs(pos[idx]) > 10) pos[idx] *= -0.9
      if (Math.abs(pos[idx + 1]) > 5) pos[idx + 1] *= -0.9
      if (Math.abs(pos[idx + 2]) > 10) pos[idx + 2] *= -0.9
    }
    geo.attributes.position.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={PARTICLE_COUNT} itemSize={3} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} count={PARTICLE_COUNT} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={size}
        vertexColors
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}
