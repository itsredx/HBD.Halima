import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useScrollStore } from '../store/scrollStore'
import { sceneProgress, smoothstep, lerp } from '../utils/transitions'

const SHARD_COUNT = 120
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

function generateShardData(): ShardData[] {
  const data: ShardData[] = []

  for (let i = 0; i < SHARD_COUNT; i++) {
    const u = Math.random()
    const v = Math.sqrt(Math.random())
    const depth = (Math.random() - 0.5) * 0.3
    const targetPos = heartPosition(u, v).clone().multiplyScalar(HEART_SCALE)
    targetPos.z += depth

    const radius = 4 + Math.random() * 6
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    const startPos = new THREE.Vector3(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.sin(phi) * Math.sin(theta),
      radius * Math.cos(phi),
    )

    const hue = 0.95 + Math.random() * 0.15
    const color = new THREE.Color().setHSL(hue % 1, 0.9, 0.5 + Math.random() * 0.3)

    const startRot = new THREE.Euler(Math.random() * Math.PI * 2, Math.random() * Math.PI * 2, Math.random() * Math.PI * 2)
    const targetRot = new THREE.Euler(0, 0, 0)

    data.push({ targetPos, startPos, targetRot, startRot, color, delay: Math.random() * 0.3 })
  }
  return data
}

export default function Heart({ scene }: { scene: 'assembly' | 'beat' | 'finale' }) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const shardData = useMemo(generateShardData, [])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const geometry = useMemo(() => new THREE.OctahedronGeometry(0.07, 0), [])
  const material = useMemo(() => new THREE.MeshPhysicalMaterial({
    metalness: 0.4,
    roughness: 0.05,
    transparent: true,
    envMapIntensity: 2,
    clearcoat: 0.8,
    reflectivity: 1,
  }), [])

  useFrame((state) => {
    const mesh = meshRef.current
    if (!mesh) return

    const progress = useScrollStore.getState().progress
    const elapsed = state.clock.elapsedTime

    if (scene === 'assembly') {
      const localProgress = sceneProgress(progress, 0.12, 0.28)
      const eased = smoothstep(localProgress)

      for (let i = 0; i < SHARD_COUNT; i++) {
        const d = shardData[i]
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
      mesh.instanceColor!.needsUpdate = true
      const mat = mesh.material as THREE.MeshPhysicalMaterial
      mat.opacity = 1
    }

    if (scene === 'beat' || scene === 'finale') {
      for (let i = 0; i < SHARD_COUNT; i++) {
        const d = shardData[i]
        const beatPhase = Math.sin(elapsed * 3) * 0.5 + 0.5
        const beatScale = 1 + beatPhase * 0.03 * (scene === 'finale' ? 3 : 1)

        dummy.position.copy(d.targetPos)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.setScalar(beatScale)
        dummy.position.y += Math.sin(elapsed * 0.8 + i * 0.1) * 0.02

        if (scene === 'finale') {
          const localProgress = sceneProgress(progress, 0.90, 1)
          if (localProgress > 0.7) {
            const explodeProgress = (localProgress - 0.7) / 0.3
            const dir = d.targetPos.clone().normalize()
            dummy.position.add(dir.multiplyScalar(explodeProgress * 10))
            const mat = mesh.material as THREE.MeshPhysicalMaterial
            mat.opacity = Math.max(0, 1 - explodeProgress * 2)
          }
        }

        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
        mesh.setColorAt(i, d.color)
      }
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor!.needsUpdate = true
    }
  })

  return (
    <instancedMesh ref={meshRef} args={[geometry, material, SHARD_COUNT]} />
  )
}
