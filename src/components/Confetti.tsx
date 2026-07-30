import { useRef, useMemo, memo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const CONFETTI_COLORS = ['#ff69b4', '#ffcc00', '#66ccff', '#ff6644', '#44ff66', '#cc44ff', '#ff4488']

function Confetti({ count = 100, active = false }: { count?: number; active?: boolean }) {
  const groupRef = useRef<THREE.Group>(null)

  const pieces = useMemo(() => {
    const p: { pos: THREE.Vector3; vel: THREE.Vector3; rot: THREE.Euler; rotVel: THREE.Vector3; color: string; size: number }[] = []
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI
      const speed = 2 + Math.random() * 4
      p.push({
        pos: new THREE.Vector3(0, 0, 0),
        vel: new THREE.Vector3(Math.sin(phi) * Math.cos(theta) * speed, Math.random() * 5 + 2, Math.sin(phi) * Math.sin(theta) * speed),
        rot: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI),
        rotVel: new THREE.Vector3((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10),
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        size: 0.03 + Math.random() * 0.05,
      })
    }
    return p
  }, [count])

  useFrame((_state, delta) => {
    if (!groupRef.current || !active) return
    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i]
      p.vel.y -= 3 * delta
      p.pos.x += p.vel.x * delta
      p.pos.y += p.vel.y * delta
      p.pos.z += p.vel.z * delta
      p.rot.x += p.rotVel.x * delta
      p.rot.y += p.rotVel.y * delta
      p.rot.z += p.rotVel.z * delta
    }
  })

  if (!active) return null

  return (
    <group ref={groupRef}>
      {pieces.map((piece, i) => (
        <mesh key={i} position={piece.pos.toArray()} rotation={piece.rot.toArray()}>
          <planeGeometry args={[piece.size, piece.size * 1.5]} />
          <meshPhysicalMaterial color={piece.color} roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  )
}

export default memo(Confetti)
