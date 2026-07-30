import { useRef, memo, Suspense, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'
import { useScrollStore } from '../store/scrollStore'
import { sceneProgress, smoothstep } from '../utils/transitions'

// ── 2D/3D Extruded Heart Shape Generator ───────────────────────────────
function createHeartShape(): THREE.Shape {
  const s = 1.0
  const shape = new THREE.Shape()
  shape.moveTo(0, -s)
  shape.bezierCurveTo(-1.2 * s, -0.3 * s, -1.2 * s, 1 * s, 0, 1 * s)
  shape.bezierCurveTo(1.2 * s, 1 * s, 1.2 * s, -0.3 * s, 0, -s)
  return shape
}

const heartShape = createHeartShape()

const extrudeSettings: THREE.ExtrudeGeometryOptions = {
  depth: 0.35,
  bevelEnabled: true,
  bevelSegments: 4,
  steps: 1,
  bevelSize: 0.08,
  bevelThickness: 0.08,
}

// ── Orbiting 3D Star & Sparkle Field Component ─────────────────────────
function IntroStarField() {
  const starsRef = useRef<THREE.Group>(null)

  const starPositions = useMemo(() => {
    const pos: [number, number, number][] = []
    for (let i = 0; i < 160; i++) {
      const x = (Math.random() - 0.5) * 18
      const y = (Math.random() - 0.5) * 14
      const z = (Math.random() - 0.5) * 12
      pos.push([x, y, z])
    }
    return pos
  }, [])

  useFrame((state) => {
    if (!starsRef.current) return
    starsRef.current.rotation.y = state.clock.elapsedTime * 0.04
    starsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.02) * 0.03
  })

  return (
    <group ref={starsRef}>
      {starPositions.map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[0.04 + (i % 3) * 0.02, 8, 8]} />
          <meshBasicMaterial
            color={i % 2 === 0 ? '#ffb6c1' : '#ffd700'}
            transparent
            opacity={0.7 + Math.sin(i + Date.now() * 0.002) * 0.3}
          />
        </mesh>
      ))}
    </group>
  )
}

// ── Cinematic 3D Galaxy Intro Scene Component ──────────────────────────
function IntroScene() {
  const groupRef = useRef<THREE.Group>(null)
  const heartRef = useRef<THREE.Mesh>(null)
  const titleRef = useRef<any>(null)
  const subtitleRef = useRef<any>(null)

  useFrame((state) => {
    const progress = useScrollStore.getState().progress
    const visible = progress >= -0.05 && progress <= 0.17
    if (!groupRef.current) return
    groupRef.current.visible = visible
    if (!visible) return

    const localProgress = sceneProgress(progress, 0, 0.12)
    const eased = smoothstep(localProgress)

    // Fade and move text upward on scroll
    if (titleRef.current && subtitleRef.current) {
      const textOpacity = Math.max(0, 1 - eased * 2.5)
      titleRef.current.opacity = textOpacity
      subtitleRef.current.opacity = textOpacity
      titleRef.current.position.y = 1.2 + eased * 1.5
      subtitleRef.current.position.y = 0.5 + eased * 1.5
    }

    // 3D Crystal Heart rotation & scale animation
    if (heartRef.current) {
      const heartScale = (1 - eased * 0.6) * 0.85
      heartRef.current.scale.setScalar(heartScale)
      heartRef.current.rotation.y = state.clock.elapsedTime * 0.5
      heartRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.4) * 0.1

      const floatY = -0.6 + Math.sin(state.clock.elapsedTime * 0.8) * 0.12
      heartRef.current.position.y = floatY - eased * 2
    }
  })

  return (
    <group ref={groupRef}>
      {/* 3D Star & Light Field */}
      <IntroStarField />

      {/* Cinematic Main Title */}
      <Suspense fallback={null}>
        <Text
          ref={titleRef}
          position={[0, 1.2, 0]}
          fontSize={0.38}
          color="#ffb6c1"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.015}
          outlineColor="#441122"
        >
          Today Isn't Just Another Day...
        </Text>

        <Text
          ref={subtitleRef}
          position={[0, 0.5, 0]}
          fontSize={0.22}
          color="#ffd700"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.01}
          outlineColor="#442200"
        >
          It's The Day The World Was Blessed With You ✨
        </Text>
      </Suspense>

      {/* 3D Glowing Extruded Crystal Heart */}
      <mesh ref={heartRef} position={[0, -0.6, 0]}>
        <extrudeGeometry args={[heartShape, extrudeSettings]} />
        <meshPhysicalMaterial
          color="#ff4d88"
          emissive="#ff1493"
          emissiveIntensity={0.6}
          roughness={0.15}
          metalness={0.2}
          clearcoat={1}
          clearcoatRoughness={0.1}
          transparent
          opacity={0.95}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Point lights for rich volumetric lighting */}
      <pointLight position={[0, 0, 3]} intensity={2.5} color="#ff69b4" />
      <pointLight position={[-4, 2, -2]} intensity={1.5} color="#ffd700" />
      <pointLight position={[4, -2, -2]} intensity={1.5} color="#ff1493" />
    </group>
  )
}

export default memo(IntroScene)
