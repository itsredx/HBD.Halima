import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

function SimpleEnv() {
  const { scene, gl } = useThree()

  useEffect(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 128
    const ctx = canvas.getContext('2d')!
    const gradient = ctx.createLinearGradient(0, 0, 0, 128)
    gradient.addColorStop(0, '#ffccdd')
    gradient.addColorStop(0.3, '#ffaacc')
    gradient.addColorStop(0.6, '#cc88bb')
    gradient.addColorStop(1, '#443355')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 256, 128)

    const texture = new THREE.CanvasTexture(canvas)
    texture.mapping = THREE.EquirectangularReflectionMapping

    const pmremGenerator = new THREE.PMREMGenerator(gl)
    pmremGenerator.compileCubemapShader()

    const envMap = pmremGenerator.fromEquirectangular(texture).texture
    scene.environment = envMap

    return () => {
      envMap.dispose()
      pmremGenerator.dispose()
      texture.dispose()
    }
  }, [])

  return null
}

export default function Lighting() {
  const mainLightRef = useRef<THREE.DirectionalLight>(null)

  useFrame((state) => {
    if (mainLightRef.current) {
      mainLightRef.current.position.x = Math.sin(state.clock.elapsedTime * 0.1) * 5
      mainLightRef.current.position.z = Math.cos(state.clock.elapsedTime * 0.1) * 5
    }
  })

  return (
    <>
      <ambientLight intensity={0.2} color="#ffccdd" />
      <directionalLight ref={mainLightRef} position={[5, 5, 5]} intensity={2.5} color="#ffeedd" />
      <directionalLight position={[-3, 2, -5]} intensity={0.8} color="#aaaaff" />
      <pointLight position={[0, 3, 0]} intensity={0.3} color="#ff69b4" />
      <fog attach="fog" args={['#1a0a1a', 8, 20]} />
      <SimpleEnv />
    </>
  )
}
