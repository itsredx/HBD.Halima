import { useRef, useMemo, memo, Suspense } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'
import { useScrollStore } from '../store/scrollStore'
import { sceneProgress, smoothstep } from '../utils/transitions'

const PHOTO_COLORS = ['#ff69b4', '#ffcc99', '#99ccff', '#ff9999', '#ccff99', '#ff99cc', '#99ffcc', '#cc99ff']

function PhotoCard({ frame, index, total }: { frame: { angle: number; radius: number; color: string; title: string }; index: number; total: number }) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    const progress = useScrollStore.getState().progress
    const galleryProgress = sceneProgress(progress, 0.80, 0.90)
    if (!groupRef.current) return

    const focusedIndex = Math.floor(galleryProgress * total)
    const isFocused = index === focusedIndex
    const targetZ = isFocused ? 0 : -1
    const targetScale = isFocused ? 1 : 0.5
    const targetOpacity = isFocused ? 1 : 0.3

    groupRef.current.position.z += (targetZ - groupRef.current.position.z) * 0.05
    groupRef.current.scale.setScalar(targetScale)

    const mat = (groupRef.current.children[0] as THREE.Mesh).material as THREE.MeshPhysicalMaterial
    mat.opacity += (targetOpacity - mat.opacity) * 0.05

    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2 + index) * 0.1
    groupRef.current.position.y += Math.sin(state.clock.elapsedTime * 0.3 + index * 0.5) * 0.002
  })

  return (
    <group
      ref={groupRef}
      position={[
        Math.cos(frame.angle) * frame.radius,
        Math.sin(frame.angle * 0.5) * 0.5,
        Math.sin(frame.angle) * frame.radius,
      ]}
    >
      <mesh>
        <planeGeometry args={[0.5, 0.5]} />
        <meshPhysicalMaterial color={frame.color} roughness={0.3} metalness={0.1} transparent opacity={0.5} />
      </mesh>
      <Suspense fallback={null}>
        <Text position={[0, 0, 0.01]} fontSize={0.04} color="#ffffff" anchorX="center" anchorY="middle">
          {frame.title}
        </Text>
      </Suspense>
      <mesh position={[0, -0.27, 0.01]}>
        <planeGeometry args={[0.06, 0.02]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.5} />
      </mesh>
    </group>
  )
}

function GalleryScene() {
  const groupRef = useRef<THREE.Group>(null)

  const photos = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => ({
      angle: (i / 8) * Math.PI * 2,
      radius: 2 + Math.random() * 0.5,
      color: PHOTO_COLORS[i % PHOTO_COLORS.length],
      title: `✨ ${i + 1}`,
    }))
  }, [])

  useFrame((state) => {
    const progress = useScrollStore.getState().progress
    const visible = progress >= 0.75 && progress <= 0.95
    if (!groupRef.current) return
    groupRef.current.visible = visible
    if (!visible) return

    const localProgress = sceneProgress(progress, 0.80, 0.90)
    const eased = smoothstep(localProgress)
    groupRef.current.rotation.y = eased * Math.PI * 2 + state.clock.elapsedTime * 0.1
    groupRef.current.scale.setScalar(eased)
  })

  return (
    <group ref={groupRef} scale={0}>
      {photos.map((frame, i) => (
        <PhotoCard key={i} frame={frame} index={i} total={photos.length} />
      ))}
    </group>
  )
}

export default memo(GalleryScene)
