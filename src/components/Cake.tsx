import { useRef, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js'
import * as THREE from 'three'

// ── Cake Model ─────────────────────────────────────────────────────────
function CakeModel() {
  const [group, setGroup] = useState<THREE.Group | null>(null)

  useEffect(() => {
    let cancelled = false

    const mtlLoader = new MTLLoader()
    mtlLoader.load('/WeddingCake/13500_Wedding_Cake.mtl', (materials) => {
      if (cancelled) return
      materials.preload()

      const objLoader = new OBJLoader()
      objLoader.setMaterials(materials)
      objLoader.load('/WeddingCake/13500_Wedding_Cake.obj', (obj) => {
        if (cancelled) return

        obj.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true
            child.receiveShadow = true
          }
        })

        obj.rotation.x = -Math.PI / 2
        obj.scale.setScalar(0.13)
        obj.position.y = -0.8

        setGroup(obj)
      })
    })

    return () => { cancelled = true }
  }, [])

  if (!group) return null
  return <primitive object={group} />
}

// ── Main Cake Component ─────────────────────────────────────────────────
export default function Cake() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (!groupRef.current) return
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.02
  })

  return (
    <group ref={groupRef} position={[0, -0.3, 0]}>
      <CakeModel />
    </group>
  )
}



