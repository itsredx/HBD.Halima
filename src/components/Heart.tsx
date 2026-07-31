import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useScrollStore } from '../store/scrollStore'
import { sceneProgress, smoothstep, lerp } from '../utils/transitions'

// ── Diamond Heart Constants & Shape Math ──────────────────────────────────
const SHARD_COUNT = 180
const HEART_SCALE = 1.5

function heartPosition(u: number, v: number): THREE.Vector3 {
  const angle = u * Math.PI * 2
  const r = v * 1.2
  const x = r * 16 * Math.pow(Math.sin(angle), 3)
  const y = r * (13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle))
  return new THREE.Vector3(x * 0.04, y * 0.04, 0)
}

interface ShardData {
  targetPos: THREE.Vector3
  startPos: THREE.Vector3
  targetRot: THREE.Euler
  startRot: THREE.Euler
  color: THREE.Color
  delay: number
}

// Pre-generated deterministic shared shard positions (prevents disappearing diamonds)
const FIXED_SHARD_DATA: ShardData[] = (function generateFixedShardData() {
  const data: ShardData[] = []
  let seed = 42
  const pseudoRandom = () => {
    const x = Math.sin(seed++) * 10000
    return x - Math.floor(x)
  }

  for (let i = 0; i < SHARD_COUNT; i++) {
    const u = pseudoRandom()
    const v = Math.sqrt(pseudoRandom())
    const depth = (pseudoRandom() - 0.5) * 0.4
    const targetPos = heartPosition(u, v).clone().multiplyScalar(HEART_SCALE)
    targetPos.z += depth

    const radius = 4 + pseudoRandom() * 6
    const theta = pseudoRandom() * Math.PI * 2
    const phi = Math.acos(2 * pseudoRandom() - 1)
    const startPos = new THREE.Vector3(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.sin(phi) * Math.sin(theta),
      radius * Math.cos(phi),
    )

    const hue = 0.94 + pseudoRandom() * 0.12
    const color = new THREE.Color().setHSL(hue % 1, 0.95, 0.55 + pseudoRandom() * 0.25)

    const startRot = new THREE.Euler(
      pseudoRandom() * Math.PI * 2,
      pseudoRandom() * Math.PI * 2,
      pseudoRandom() * Math.PI * 2,
    )
    const targetRot = new THREE.Euler(0, 0, (pseudoRandom() - 0.5) * 0.5)

    data.push({ targetPos, startPos, targetRot, startRot, color, delay: pseudoRandom() * 0.3 })
  }
  return data
})()

// ── 3D Diamond Heart Component ────────────────────────────────────────────
export default function Heart({ scene }: { scene: 'assembly' | 'beat' | 'finale' }) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  // Diamond Octahedron Crystal Geometry
  const geometry = useMemo(() => new THREE.OctahedronGeometry(0.075, 0), [])

  // Sparkling Refractive Diamond Material
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#ff2d75',
        emissive: '#ff0055',
        emissiveIntensity: 0.6,
        metalness: 0.3,
        roughness: 0.08,
        transmission: 0.5,
        ior: 2.4, // Real Diamond Refractive Index
        thickness: 0.4,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        reflectivity: 1.0,
        transparent: true,
      }),
    [],
  )

  useFrame((state) => {
    const mesh = meshRef.current
    if (!mesh) return

    const progress = useScrollStore.getState().progress
    const elapsed = state.clock.elapsedTime

    if (scene === 'assembly') {
      const localProgress = sceneProgress(progress, 0.12, 0.28)
      const eased = smoothstep(localProgress)

      for (let i = 0; i < SHARD_COUNT; i++) {
        const d = FIXED_SHARD_DATA[i]
        const delayProgress = Math.max(0, Math.min(1, (eased - d.delay) / (1 - d.delay)))
        const sp = smoothstep(delayProgress)

        dummy.position.lerpVectors(d.startPos, d.targetPos, sp)
        dummy.rotation.x = lerp(d.startRot.x, d.targetRot.x, sp)
        dummy.rotation.y = lerp(d.startRot.y, d.targetRot.y, sp)
        dummy.rotation.z = lerp(d.startRot.z, d.targetRot.z, sp)
        const scale = sp < 0.1 ? sp * 10 : 1
        dummy.scale.setScalar(scale)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
        mesh.setColorAt(i, d.color)
      }
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      const mat = mesh.material as THREE.MeshPhysicalMaterial
      mat.opacity = 1
      mat.emissiveIntensity = 0.5
    }

    if (scene === 'beat' || scene === 'finale') {
      // Authentic Lub-Dub Heartbeat Double Pulse
      const cycle = (elapsed * 1.5) % 1.0
      let pulseScale = 1.0
      let emissivePower = 0.5

      if (cycle < 0.15) {
        // Lub (First strong heartbeat pulse)
        const t = Math.sin((cycle / 0.15) * Math.PI)
        pulseScale = 1.0 + t * 0.22 // 22% heart expansion!
        emissivePower = 0.5 + t * 1.4 // Bright glow pulse!
      } else if (cycle >= 0.20 && cycle < 0.35) {
        // Dub (Second heartbeat pulse)
        const t = Math.sin(((cycle - 0.20) / 0.15) * Math.PI)
        pulseScale = 1.0 + t * 0.14 // 14% secondary pulse!
        emissivePower = 0.5 + t * 0.9
      }

      const mat = mesh.material as THREE.MeshPhysicalMaterial
      mat.emissiveIntensity = emissivePower

      for (let i = 0; i < SHARD_COUNT; i++) {
        const d = FIXED_SHARD_DATA[i]

        // Radial expansion along position vector for realistic heart contraction & expansion
        const PulsedPos = d.targetPos.clone().multiplyScalar(pulseScale)

        // Subtle shimmering tilt per shard
        const shimmerRotX = d.targetRot.x + Math.sin(elapsed * 2 + i) * 0.1
        const shimmerRotY = d.targetRot.y + Math.cos(elapsed * 2 + i) * 0.1

        dummy.position.copy(PulsedPos)
        dummy.rotation.set(shimmerRotX, shimmerRotY, d.targetRot.z)
        dummy.scale.setScalar(pulseScale)

        // Float up/down gently
        dummy.position.y += Math.sin(elapsed * 0.8 + i * 0.1) * 0.015

        if (scene === 'finale') {
          const localProgress = sceneProgress(progress, 0.90, 1)
          if (localProgress > 0.7) {
            const explodeProgress = (localProgress - 0.7) / 0.3
            const dir = d.targetPos.clone().normalize()
            dummy.position.add(dir.multiplyScalar(explodeProgress * 10))
            mat.opacity = Math.max(0, 1 - explodeProgress * 2)
          }
        }

        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
        mesh.setColorAt(i, d.color)
      }
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  })

  return <instancedMesh ref={meshRef} args={[geometry, material, SHARD_COUNT]} />
}

