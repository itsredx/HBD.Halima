import { useRef, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js'
import { motion, AnimatePresence } from 'framer-motion'
import * as THREE from 'three'
import { useScrollStore } from '../store/scrollStore'

// ── 3D Wedding Cake Model ──────────────────────────────────────────────
function Cake3DModel() {
  const [group, setGroup] = useState<THREE.Group | null>(null)
  const groupRef = useRef<THREE.Group>(null)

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
        obj.scale.setScalar(0.14)
        obj.position.y = -0.75

        setGroup(obj)
      })
    })

    return () => { cancelled = true }
  }, [])

  useFrame((state) => {
    if (!groupRef.current) return
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.4
  })

  if (!group) return null

  return (
    <group ref={groupRef}>
      <primitive object={group} />
    </group>
  )
}

// ── 3D Wedding Cake Canvas & Sparkles Container ─────────────────────────
function Celebration3DCakeContainer() {
  return (
    <div style={{ position: 'relative', width: '320px', height: '340px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* Orbiting Sparkles */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
        style={{
          position: 'absolute',
          inset: '-20px',
          pointerEvents: 'none',
          zIndex: 10,
        }}
      >
        <span style={{ position: 'absolute', top: '5%', left: '10%', fontSize: '26px' }}>✨</span>
        <span style={{ position: 'absolute', top: '15%', right: '8%', fontSize: '28px' }}>💖</span>
        <span style={{ position: 'absolute', bottom: '20%', left: '5%', fontSize: '24px' }}>🌸</span>
        <span style={{ position: 'absolute', bottom: '15%', right: '12%', fontSize: '22px' }}>⭐</span>
        <span style={{ position: 'absolute', top: '45%', left: '-5%', fontSize: '20px' }}>💫</span>
      </motion.div>

      {/* 3D R3F Canvas Container */}
      <div style={{ width: '280px', height: '240px', borderRadius: '24px', overflow: 'hidden', background: 'radial-gradient(circle at 50% 50%, rgba(255, 230, 240, 0.2), rgba(0, 0, 0, 0))' }}>
        <Canvas
          camera={{ position: [0, 1.5, 3.8], fov: 45 }}
          gl={{ antialias: true }}
        >
          <ambientLight intensity={1.5} />
          <directionalLight position={[5, 10, 5]} intensity={1.8} />
          <pointLight position={[-5, 5, -5]} intensity={1.0} color="#ff99bb" />
          <Cake3DModel />
        </Canvas>
      </div>

      {/* 2D Tag with sands.jpg photo attached to the 3D cake */}
      <motion.div
        animate={{ y: [-4, 4, -4], rotate: [-2, 2, -2] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          marginTop: '-30px',
          zIndex: 20,
          background: '#ffffff',
          borderRadius: '16px',
          padding: '10px 10px 14px 10px',
          boxShadow: '0 12px 30px rgba(0, 0, 0, 0.35)',
          border: '2px solid #ffd700',
          width: '210px',
          textAlign: 'center',
          position: 'relative',
        }}
      >
        {/* Golden Ribbon String */}
        <div style={{ width: '2px', height: '30px', background: '#ffd700', margin: '-38px auto 8px auto', boxShadow: '0 0 6px #ffd700' }} />

        {/* sands.jpg photo */}
        <div style={{ width: '100%', height: '110px', borderRadius: '10px', overflow: 'hidden', border: '1px solid #eee' }}>
          <img src="/sands.jpg" alt="Sweet Memory" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <p style={{ margin: '8px 0 0 0', fontFamily: "'Dancing Script', cursive", fontSize: '1.15rem', color: '#d4567a', fontWeight: 700 }}>
          Sweet & Salty ❤️
        </p>
      </motion.div>
    </div>
  )
}

// ── Fullscreen Post-Raindrop Celebration Section Component ────────────────
export default function CelebrationSection() {
  const progress = useScrollStore((s) => s.progress)
  const setIsFinaleViewActive = useScrollStore((s) => s.setIsFinaleViewActive)
  const isFinaleViewActive = useScrollStore((s) => s.isFinaleViewActive)
  const [step, setStep] = useState<1 | 2 | 3>(1)

  // Activates after Raindrop Gallery finishes (~0.96 progress)
  const isVisible = progress >= 0.96 && step !== 3 && !isFinaleViewActive

  // Reset step if user scrolls back into earlier scenes
  useEffect(() => {
    if (progress < 0.94) {
      setStep(1)
      setIsFinaleViewActive(false)
    }
  }, [progress, setIsFinaleViewActive])

  if (!isVisible) return null

  const handleFinaleClick = () => {
    setIsFinaleViewActive(true)
    setStep(3)
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="celebration-panel"
        initial={{ opacity: 0, x: -100 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 100, scale: 0.9 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 60,
          background: 'radial-gradient(circle at 50% 35%, #580c29 0%, #2b0413 60%, #0d0106 100%)',
          boxShadow: 'inset 0 0 100px rgba(255, 182, 193, 0.15)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '40px 24px 48px 24px',
          boxSizing: 'border-box',
          overflowY: 'auto',
        }}
      >
        {/* Top Header Title */}
        <div style={{ textAlign: 'center', zIndex: 70 }}>
          <h2
            style={{
              fontFamily: "'Great Vibes', cursive",
              color: '#ffaacc',
              fontSize: '2.8rem',
              margin: 0,
              textShadow: '0 0 16px rgba(255, 105, 180, 0.6)',
            }}
          >
            {step === 1 ? 'Birthday Celebration ✨' : 'Endless Joy & Love ❤️'}
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#ff99bb', textTransform: 'uppercase', letterSpacing: '3px', margin: '4px 0 0 0' }}>
            {step === 1 ? 'Forever & Always' : 'Looking Ahead'}
          </p>
        </div>

        {/* Content Section Split */}
        <div
          style={{
            width: 'min(94vw, 1000px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-around',
            flexWrap: 'wrap',
            gap: '32px',
            margin: '20px 0',
          }}
        >
          {step === 1 ? (
            <>
              {/* Left Side: Video 1 Auto-Play */}
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                style={{ flex: '1 1 340px', maxWidth: '440px' }}
              >
                <video
                  src="/vids_1.MP4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  style={{
                    width: '100%',
                    maxHeight: '480px',
                    borderRadius: '24px',
                    objectFit: 'cover',
                    border: '3px solid rgba(255, 182, 193, 0.7)',
                    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), 0 0 30px rgba(255, 105, 180, 0.3)',
                  }}
                />
              </motion.div>

              {/* Right Side: 3D Wedding Cake Model + sands.jpg Tag */}
              <motion.div
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                style={{ flex: '1 1 340px', display: 'flex', justifyContent: 'center' }}
              >
                <Celebration3DCakeContainer />
              </motion.div>
            </>
          ) : (
            <>
              {/* Step 2 Left Side: Romantic Celebration Wishes Card */}
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                style={{
                  flex: '1 1 340px',
                  maxWidth: '460px',
                  background: 'rgba(255, 255, 255, 0.95)',
                  borderRadius: '28px',
                  padding: '36px 30px',
                  border: '2px solid rgba(255, 182, 193, 0.8)',
                  boxShadow: '0 20px 60px rgba(212, 86, 122, 0.3)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '40px', marginBottom: '12px' }}>🎆</div>
                <h3 style={{ fontFamily: "'Great Vibes', cursive", color: '#d4567a', fontSize: '2.4rem', margin: '0 0 12px 0' }}>
                  A Wish For You
                </h3>
                <p style={{ fontFamily: "'Dancing Script', cursive", fontSize: '1.4rem', color: '#442233', lineHeight: '1.6', margin: 0 }}>
                  May your year ahead be blessed with health, pure happiness, and unforgettable moments filled with laughter and love. Happy Birthday! ❤️✨
                </p>
              </motion.div>

              {/* Step 2 Right Side: Video 2 Auto-Play */}
              <motion.div
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                style={{ flex: '1 1 340px', maxWidth: '440px' }}
              >
                <video
                  src="/vids_2.MP4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  style={{
                    width: '100%',
                    maxHeight: '480px',
                    borderRadius: '24px',
                    objectFit: 'cover',
                    border: '3px solid rgba(255, 182, 193, 0.7)',
                    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), 0 0 30px rgba(255, 105, 180, 0.3)',
                  }}
                />
              </motion.div>
            </>
          )}
        </div>

        {/* Bottom Interactive Navigation Controls */}
        <div style={{ zIndex: 70, display: 'flex', gap: '16px', alignItems: 'center' }}>
          {step === 1 ? (
            <button
              onClick={() => setStep(2)}
              style={{
                background: 'linear-gradient(135deg, #d4567a, #ff69b4)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '30px',
                padding: '14px 36px',
                fontSize: '1.1rem',
                fontWeight: 600,
                boxShadow: '0 10px 30px rgba(212, 86, 122, 0.5), 0 0 20px rgba(255, 105, 180, 0.4)',
                cursor: 'pointer',
                transition: 'transform 0.2s',
              }}
            >
              Next ✨
            </button>
          ) : (
            <>
              {/* Step 2 Back Button */}
              <button
                onClick={() => setStep(1)}
                style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  color: '#d4567a',
                  border: '1.5px solid rgba(255, 182, 193, 0.8)',
                  borderRadius: '30px',
                  padding: '14px 28px',
                  fontSize: '1.05rem',
                  fontWeight: 600,
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                  cursor: 'pointer',
                  transition: 'transform 0.2s',
                }}
              >
                ← Back
              </button>

              {/* Step 2 Final Next Button: Takes us to 3D Fireworks Finale View */}
              <button
                onClick={handleFinaleClick}
                style={{
                  background: 'linear-gradient(135deg, #ff69b4, #d4567a)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '30px',
                  padding: '14px 36px',
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  boxShadow: '0 10px 30px rgba(212, 86, 122, 0.5), 0 0 20px rgba(255, 105, 180, 0.4)',
                  cursor: 'pointer',
                }}
              >
                Next 🎆
              </button>
            </>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

