import { useRef, useMemo, Suspense } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'

// ── Custom Envelope Geometry ────────────────────────────────────────────
function TopFlapGeometry() {
  const geom = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-0.8, 0)
    shape.lineTo(0.8, 0)
    shape.lineTo(0, -0.55)
    shape.closePath()
    return new THREE.ShapeGeometry(shape)
  }, [])

  return <primitive object={geom} attach="geometry" />
}

function BottomFlapGeometry() {
  const geom = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-0.8, -0.55)
    shape.lineTo(0.8, -0.55)
    shape.lineTo(0, 0.05)
    shape.closePath()
    return new THREE.ShapeGeometry(shape)
  }, [])

  return <primitive object={geom} attach="geometry" />
}

function SideFlapGeometry({ side }: { side: 'left' | 'right' }) {
  const geom = useMemo(() => {
    const shape = new THREE.Shape()
    const sign = side === 'left' ? -1 : 1
    shape.moveTo(sign * 0.8, -0.55)
    shape.lineTo(sign * 0.8, 0.55)
    shape.lineTo(0, 0)
    shape.closePath()
    return new THREE.ShapeGeometry(shape)
  }, [side])

  return <primitive object={geom} attach="geometry" />
}

interface Envelope3DProps {
  progress: number // Local progress 0 to 1
}

// ── 3D Envelope & Unfolding Paper ─────────────────────────────────────────
export default function Envelope3D({ progress }: { progress: number }) {
  const groupRef = useRef<THREE.Group>(null)
  const flapGroupRef = useRef<THREE.Group>(null)
  const paperMeshRef = useRef<THREE.Group>(null)

  // Progress breakdown:
  // 0.0 -> 0.2: Envelope rises & faces camera
  // 0.2 -> 0.5: Top Flap opens (0 -> Math.PI rad)
  // 0.5 -> 0.8: Letter Paper slides up out of envelope
  // 0.8 -> 1.0: Paper expands towards camera (hands off to 2D DOM modal)
  const flapProgress = Math.max(0, Math.min(1, (progress - 0.2) / 0.3))
  const slideProgress = Math.max(0, Math.min(1, (progress - 0.5) / 0.3))
  const scaleProgress = Math.max(0, Math.min(1, (progress - 0.78) / 0.15))

  useFrame((state) => {
    if (!groupRef.current) return

    // Subtle gentle floating hover motion
    const floatY = Math.sin(state.clock.elapsedTime * 0.8) * 0.05
    groupRef.current.position.y = floatY

    // Tilt envelope slightly towards camera
    groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.4) * 0.05 + 0.1
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.05

    // Flap Rotation (opens backwards)
    if (flapGroupRef.current) {
      flapGroupRef.current.rotation.x = flapProgress * Math.PI
    }

    // Paper Slide Animation
    if (paperMeshRef.current) {
      paperMeshRef.current.position.y = slideProgress * 0.85
      paperMeshRef.current.position.z = 0.02 + slideProgress * 0.08
      
      // Paper expansion zoom when transitioning to 2D
      const scale = 1 + scaleProgress * 1.5
      paperMeshRef.current.scale.setScalar(scale)
    }

    // Envelope opacity/fadeout as 2D letter modal takes over
    const envelopeOpacity = 1 - scaleProgress
    groupRef.current.scale.setScalar(1 - scaleProgress * 0.3)

    groupRef.current.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material) {
        const mat = child.material as THREE.MeshPhysicalMaterial | THREE.MeshBasicMaterial
        mat.transparent = true
        mat.opacity = envelopeOpacity
      }
    })
  })

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* 1. Envelope Back Base Plate */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[1.6, 1.1]} />
        <meshPhysicalMaterial color="#fff0f5" roughness={0.3} metalness={0.05} side={THREE.DoubleSide} />
      </mesh>

      {/* 2. Letter Paper Mesh inside cavity */}
      <group ref={paperMeshRef} position={[0, 0, 0.02]}>
        {/* Paper Sheet */}
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[1.45, 0.98]} />
          <meshPhysicalMaterial color="#ffffff" roughness={0.2} metalness={0.02} side={THREE.DoubleSide} />
        </mesh>

        {/* Decorative Gold Border on Paper */}
        <mesh position={[0, 0, 0.001]}>
          <planeGeometry args={[1.4, 0.93]} />
          <meshBasicMaterial color="#ffe4e1" side={THREE.DoubleSide} />
        </mesh>

        {/* Letter Preview Title */}
        <Suspense fallback={null}>
          <Text position={[0, 0.22, 0.003]} fontSize={0.08} color="#d4567a" anchorX="center" anchorY="middle">
            A Message For You
          </Text>
        </Suspense>

        <Suspense fallback={null}>
          <Text position={[0, 0.05, 0.003]} fontSize={0.05} color="#666" anchorX="center" anchorY="middle">
            Dearest Halima ❤️
          </Text>
        </Suspense>

        <Suspense fallback={null}>
          <Text position={[0, -0.18, 0.003]} fontSize={0.038} color="#888" anchorX="center" anchorY="middle">
            ✨ Scroll to read full letter ✨
          </Text>
        </Suspense>
      </group>

      {/* 3. Left & Right Side Pocket Flaps */}
      <mesh position={[0, 0, 0.03]}>
        <SideFlapGeometry side="left" />
        <meshPhysicalMaterial color="#ffe4e8" roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <SideFlapGeometry side="right" />
        <meshPhysicalMaterial color="#ffe4e8" roughness={0.4} side={THREE.DoubleSide} />
      </mesh>

      {/* 4. Bottom Pocket Flap */}
      <mesh position={[0, 0, 0.04]}>
        <BottomFlapGeometry />
        <meshPhysicalMaterial color="#ffd1dc" roughness={0.4} side={THREE.DoubleSide} />
      </mesh>

      {/* 5. Top Animated Opening Flap hinged at top edge */}
      <group ref={flapGroupRef} position={[0, 0.55, 0.05]}>
        <mesh position={[0, 0, 0]}>
          <TopFlapGeometry />
          <meshPhysicalMaterial color="#ffc0cb" roughness={0.4} side={THREE.DoubleSide} />
        </mesh>

        {/* Wax Heart Seal on Flap Tip */}
        <mesh position={[0, -0.42, 0.005]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshPhysicalMaterial color="#cc1144" roughness={0.2} metalness={0.1} />
        </mesh>
        <Suspense fallback={null}>
          <Text position={[0, -0.42, 0.086]} fontSize={0.06} color="#ffffff" anchorX="center" anchorY="middle">
            ❤️
          </Text>
        </Suspense>
      </group>
    </group>
  )
}
