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
          <img src="/sands.webp" alt="Sweet Memory" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <p style={{ margin: '8px 0 0 0', fontFamily: "'Dancing Script', cursive", fontSize: '1.15rem', color: '#d4567a', fontWeight: 700 }}>
          Sweet & Salty ❤️
        </p>
      </motion.div>
    </div>
  )
}

// ── Ripple Animation Component ──────────────────────────────────────────
function RippleRings() {
  return (
    <div
      style={{
        position: 'absolute',
        inset: '-60px',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
        borderRadius: '40px',
      }}
    >
      {[0, 1.0, 2.0, 3.0].map((delay, idx) => (
        <motion.div
          key={idx}
          initial={{ scale: 0.5, opacity: 0.8 }}
          animate={{ scale: 2.2, opacity: 0 }}
          transition={{
            duration: 4,
            repeat: Infinity,
            delay,
            ease: 'easeOut',
          }}
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: '280px',
            height: '280px',
            marginTop: '-140px',
            marginLeft: '-140px',
            borderRadius: '50%',
            border: '2px solid rgba(255, 105, 180, 0.6)',
            boxShadow: '0 0 25px rgba(255, 182, 193, 0.4), inset 0 0 25px rgba(255, 105, 180, 0.3)',
            background:
              'radial-gradient(circle, rgba(255, 105, 180, 0.12) 0%, rgba(212, 86, 122, 0.04) 60%, transparent 100%)',
          }}
        />
      ))}
    </div>
  )
}

// ── Voice Note Player Card Component ─────────────────────────────────────
function VoiceNotePlayerCard({ onAudioEnded }: { onAudioEnded?: () => void }) {
  const setIsVoicePlaying = useScrollStore((s) => s.setIsVoicePlaying)
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  useEffect(() => {
    return () => {
      // Pause voice and notify store when leaving or unmounting
      if (audioRef.current) {
        audioRef.current.pause()
      }
      setIsVoicePlaying(false)
    }
  }, [setIsVoicePlaying])

  const togglePlayPause = () => {
    const audio = audioRef.current
    if (!audio) return

    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
      setIsVoicePlaying(false)
    } else {
      audio.play().then(() => {
        setIsPlaying(true)
        setIsVoicePlaying(true)
      }).catch((err) => {
        console.error('Audio play error:', err)
      })
    }
  }

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime)
    }
  }

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration)
    }
  }

  const handleEnded = () => {
    setIsPlaying(false)
    setIsVoicePlaying(false)
    if (onAudioEnded) {
      onAudioEnded()
    }
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value)
    if (audioRef.current) {
      audioRef.current.currentTime = time
      setCurrentTime(time)
    }
  }

  const formatTime = (timeInSec: number) => {
    if (isNaN(timeInSec) || timeInSec === 0) return '0:00'
    const minutes = Math.floor(timeInSec / 60)
    const seconds = Math.floor(timeInSec % 60)
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: -20 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      style={{
        width: 'min(94vw, 560px)',
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '32px',
        padding: '36px 32px',
        border: '2px solid rgba(255, 182, 193, 0.85)',
        boxShadow: '0 24px 70px rgba(212, 86, 122, 0.35), 0 0 35px rgba(255, 105, 180, 0.25)',
        textAlign: 'center',
        position: 'relative',
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        margin: '20px 0',
      }}
    >
      <audio
        ref={audioRef}
        src="/voice.mp3"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        onPlay={() => {
          setIsPlaying(true)
          setIsVoicePlaying(true)
        }}
        onPause={() => {
          setIsPlaying(false)
          setIsVoicePlaying(false)
        }}
      />

      {/* Mic Badge Icon */}
      <div
        style={{
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #ff69b4, #d4567a)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '32px',
          boxShadow: '0 10px 25px rgba(212, 86, 122, 0.4), 0 0 20px rgba(255, 105, 180, 0.3)',
          marginBottom: '16px',
        }}
      >
        🎙️
      </div>

      <h3
        style={{
          fontFamily: "'Great Vibes', cursive",
          color: '#d4567a',
          fontSize: '2.6rem',
          margin: '0 0 8px 0',
          textShadow: '0 2px 8px rgba(212, 86, 122, 0.2)',
        }}
      >
        A Voice Note For You
      </h3>

      <p
        style={{
          fontFamily: "'Dancing Script', cursive",
          fontSize: '1.25rem',
          color: '#552233',
          lineHeight: '1.5',
          margin: '0 0 24px 0',
          fontWeight: 600,
        }}
      >
        "I recorded this special message just for you. Click play to listen ❤️"
      </p>

      {/* Animated Equalizer Waveform Bars when playing */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          height: '40px',
          marginBottom: '20px',
        }}
      >
        {[0.4, 0.8, 0.5, 1.0, 0.7, 0.9, 0.6, 0.85, 0.45, 0.75, 0.95, 0.5].map((heightScale, idx) => (
          <motion.div
            key={idx}
            animate={
              isPlaying
                ? { height: [`${12 * heightScale}px`, `${38 * heightScale}px`, `${12 * heightScale}px`] }
                : { height: '8px' }
            }
            transition={
              isPlaying
                ? {
                    duration: 0.6 + (idx % 4) * 0.15,
                    repeat: Infinity,
                    repeatType: 'reverse',
                    ease: 'easeInOut',
                    delay: idx * 0.05,
                  }
                : { duration: 0.3 }
            }
            style={{
              width: '6px',
              borderRadius: '4px',
              background: 'linear-gradient(180deg, #ff69b4, #d4567a)',
              boxShadow: isPlaying ? '0 0 8px rgba(255, 105, 180, 0.6)' : 'none',
            }}
          />
        ))}
      </div>

      {/* Big Play / Pause Button */}
      <motion.button
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        onClick={togglePlayPause}
        style={{
          width: '76px',
          height: '76px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #d4567a, #ff69b4)',
          border: '3px solid #ffffff',
          color: '#ffffff',
          fontSize: '2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 12px 30px rgba(212, 86, 122, 0.45), 0 0 25px rgba(255, 105, 180, 0.35)',
          marginBottom: '20px',
        }}
      >
        {isPlaying ? '⏸️' : '▶️'}
      </motion.button>

      {/* Audio Timeline & Seek Slider */}
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <input
          type="range"
          min={0}
          max={duration || 100}
          value={currentTime}
          onChange={handleSeek}
          style={{
            width: '100%',
            accentColor: '#d4567a',
            cursor: 'pointer',
            height: '6px',
            borderRadius: '3px',
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#884455', fontWeight: 600 }}>
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Status Note */}
      <div
        style={{
          marginTop: '16px',
          fontSize: '0.85rem',
          color: '#d4567a',
          fontWeight: 600,
          background: 'rgba(255, 192, 203, 0.25)',
          padding: '6px 16px',
          borderRadius: '20px',
          border: '1px solid rgba(255, 182, 193, 0.6)',
        }}
      >
        {isPlaying ? '🎵 Background music lowered • Voice playing...' : '✨ Press play to listen'}
      </div>
    </motion.div>
  )
}

// ── Fullscreen Post-Raindrop Celebration Section Component ────────────────
interface RipplePoint {
  id: number
  x: number
  y: number
}

export default function CelebrationSection() {
  const progress = useScrollStore((s) => s.progress)
  const setIsFinaleViewActive = useScrollStore((s) => s.setIsFinaleViewActive)
  const isFinaleViewActive = useScrollStore((s) => s.isFinaleViewActive)
  const isAutoPlaying = useScrollStore((s) => s.isAutoPlaying)
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(1)
  const [ripples, setRipples] = useState<RipplePoint[]>([])

  // Activates after Raindrop Gallery finishes (~0.96 progress)
  const isVisible = progress >= 0.96 && step !== 7 && !isFinaleViewActive

  // Reset step if user scrolls back into earlier scenes or returns from finale
  useEffect(() => {
    if (progress < 0.94) {
      setStep(1)
      setIsFinaleViewActive(false)
    } else if (!isFinaleViewActive && step === 7) {
      setStep(6)
    }
  }, [progress, isFinaleViewActive, step, setIsFinaleViewActive])

  const handleFinaleClick = () => {
    setIsFinaleViewActive(true)
    setStep(7)
  }

  // Handle video completion during Auto-Play mode
  const handleVideoEnded = (currentStep: number) => {
    if (!isAutoPlaying) return
    if (currentStep === 1) setStep(2)
    else if (currentStep === 2) setStep(3)
    else if (currentStep === 4) setStep(5)
  }

  // Auto-advance step 3 and step 5 (non-video text & image cards) after reading time
  useEffect(() => {
    if (!isAutoPlaying || !isVisible) return

    if (step === 3) {
      const timer = setTimeout(() => {
        setStep(4)
      }, 8000)
      return () => clearTimeout(timer)
    } else if (step === 5) {
      const timer = setTimeout(() => {
        setStep(6)
      }, 10000)
      return () => clearTimeout(timer)
    }
  }, [isAutoPlaying, isVisible, step])

  if (!isVisible) return null

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const newRipple = { id: Date.now(), x, y }
    setRipples((prev) => [...prev.slice(-10), newRipple])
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
            {step === 1
              ? 'Birthday Celebration ✨'
              : step === 2
              ? 'Endless Joy & Love ❤️'
              : step === 3
              ? 'A Special Reminder ✨'
              : step === 4
              ? 'Unwrapping The Cake 🎂'
              : step === 5
              ? 'Celebrating Together 💕'
              : 'A Voice From My Heart 🎙️'}
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#ff99bb', textTransform: 'uppercase', letterSpacing: '3px', margin: '4px 0 0 0' }}>
            {step === 1
              ? 'Forever & Always'
              : step === 2
              ? 'Looking Ahead'
              : step === 3
              ? 'From My Heart'
              : step === 4
              ? 'Sweet Surprise'
              : step === 5
              ? 'So Cute 🥰'
              : 'Listen With Love ❤️'}
          </p>
        </div>

        {/* Content Section Split with Slide Animations */}
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: -60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -60 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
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
                  loop={!isAutoPlaying}
                  muted
                  playsInline
                  onEnded={() => handleVideoEnded(1)}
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
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 80 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -80 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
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
                  loop={!isAutoPlaying}
                  muted
                  playsInline
                  onEnded={() => handleVideoEnded(2)}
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
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 120 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -120 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              onClick={handleContainerClick}
              style={{
                position: 'relative',
                width: 'min(94vw, 1000px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-around',
                flexWrap: 'wrap',
                gap: '36px',
                margin: '20px 0',
                cursor: 'pointer',
              }}
            >
              {/* Interactive Click Ripples */}
              {ripples.map((r) => (
                <motion.span
                  key={r.id}
                  initial={{ scale: 0, opacity: 0.9 }}
                  animate={{ scale: 4.5, opacity: 0 }}
                  transition={{ duration: 1.4, ease: 'easeOut' }}
                  style={{
                    position: 'absolute',
                    top: r.y - 45,
                    left: r.x - 45,
                    width: '90px',
                    height: '90px',
                    borderRadius: '50%',
                    border: '2px solid rgba(255, 215, 0, 0.85)',
                    background: 'radial-gradient(circle, rgba(255, 182, 193, 0.5) 0%, transparent 80%)',
                    boxShadow: '0 0 20px rgba(255, 105, 180, 0.7)',
                    pointerEvents: 'none',
                    zIndex: 40,
                  }}
                />
              ))}

              {/* Step 3 Left Side: Birthday Wish Image Card with Ripple Rings */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, x: -40 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                style={{
                  position: 'relative',
                  flex: '1 1 340px',
                  maxWidth: '440px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                {/* Concentric Ripple Rings behind Image */}
                <RippleRings />

                {/* Framed Image Card */}
                <div
                  style={{
                    position: 'relative',
                    zIndex: 10,
                    background: '#ffffff',
                    borderRadius: '24px',
                    padding: '16px 16px 20px 16px',
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5), 0 0 35px rgba(255, 105, 180, 0.4)',
                    border: '2.5px solid rgba(255, 182, 193, 0.8)',
                    width: '100%',
                    maxWidth: '380px',
                    textAlign: 'center',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      maxHeight: '380px',
                      borderRadius: '16px',
                      overflow: 'hidden',
                      boxShadow: 'inset 0 0 10px rgba(0,0,0,0.1)',
                    }}
                  >
                    <img
                      src="/birthday_wish.webp"
                      alt="Birthday Wish"
                      style={{
                        width: '100%',
                        height: '100%',
                        maxHeight: '380px',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                  </div>
                  <p
                    style={{
                      margin: '12px 0 0 0',
                      fontFamily: "'Dancing Script', cursive",
                      fontSize: '1.25rem',
                      color: '#d4567a',
                      fontWeight: 700,
                    }}
                  >
                    Endless Love & Memories 💖
                  </p>
                </div>
              </motion.div>

              {/* Step 3 Right Side: Heartfelt Love Message Card */}
              <motion.div
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                style={{
                  flex: '1 1 340px',
                  maxWidth: '460px',
                  background: 'rgba(255, 255, 255, 0.95)',
                  borderRadius: '28px',
                  padding: '36px 30px',
                  border: '2px solid rgba(255, 182, 193, 0.8)',
                  boxShadow: '0 20px 60px rgba(212, 86, 122, 0.35), 0 0 30px rgba(255, 192, 203, 0.25)',
                  textAlign: 'center',
                  position: 'relative',
                  zIndex: 10,
                }}
              >
                <div style={{ fontSize: '42px', marginBottom: '12px' }}>💖</div>
                <h3
                  style={{
                    fontFamily: "'Great Vibes', cursive",
                    color: '#d4567a',
                    fontSize: '2.5rem',
                    margin: '0 0 16px 0',
                    textShadow: '0 2px 8px rgba(212, 86, 122, 0.2)',
                  }}
                >
                  Forever & Always
                </h3>
                <p
                  style={{
                    fontFamily: "'Dancing Script', cursive",
                    fontSize: '1.45rem',
                    color: '#331122',
                    lineHeight: '1.7',
                    margin: 0,
                    fontWeight: 600,
                  }}
                >
                  "I just want to remind you that I love you through the brightest days and the darkest nights."
                </p>
                <div style={{ marginTop: '18px', fontSize: '20px', letterSpacing: '4px' }}>
                  ✨ 🌙 ☀️ ✨
                </div>
              </motion.div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, x: 120 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 120 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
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
              {/* Step 4 Left Side: Cake Video Unboxing */}
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                style={{ flex: '1 1 340px', maxWidth: '440px' }}
              >
                <video
                  src="/cake_vid.mp4"
                  autoPlay
                  loop={!isAutoPlaying}
                  muted
                  playsInline
                  onEnded={() => handleVideoEnded(4)}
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

              {/* Step 4 Right Side: Romantic Cake Card */}
              <motion.div
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                style={{
                  flex: '1 1 340px',
                  maxWidth: '600px',
                  maxHeight: '500px',
                  background: 'rgba(255, 255, 255, 0.95)',
                  borderRadius: '28px',
                  padding: '36px 30px',
                  border: '2px solid rgba(255, 182, 193, 0.8)',
                  boxShadow: '0 20px 60px rgba(212, 86, 122, 0.35), 0 0 30px rgba(255, 192, 203, 0.25)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '42px', marginBottom: '12px' }}>🎂</div>
                <h3
                  style={{
                    fontFamily: "'Great Vibes', cursive",
                    color: '#d4567a',
                    fontSize: '2.5rem',
                    margin: '0 0 14px 0',
                    textShadow: '0 2px 8px rgba(212, 86, 122, 0.2)',
                  }}
                >
                  Happy birthday
                </h3>
                <p
                  style={{
                    fontFamily: "'Dancing Script', cursive",
                    fontSize: '1.2rem',
                    color: '#442233',
                    lineHeight: '1.65',
                    margin: 0,
                    fontWeight: 600,
                  }}
                >
                  Happy birthday to the most beautiful girl in the world🥳
You make every day feel like a celebration, but today is extra special because it’s your birthday🎂 
May this day be as sunny as your smile and as beautiful as you are😍
Happy Birthday to my dearest friend and lover❤️‍🩹❤️‍🩹❤️‍🩹
Wishing you a day filled with happiness and a year filled with joy🤩 
Wishing you a very happy birthday!🎉 
May all your dreams come true😇
I am happy that you choose to share your special day with me🥰
Words are not enough to express my feelings for you❤️❤️❤️
God bless your new age 💯
                </p>
              </motion.div>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, x: 120 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -120 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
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
              {/* Step 5 Left Side: ASCII Art & Cute Character Card */}
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                style={{
                  flex: '1 1 340px',
                  maxWidth: '440px',
                  background: 'rgba(20, 10, 30, 0.8)',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  borderRadius: '28px',
                  padding: '28px 24px',
                  border: '2px solid rgba(255, 182, 193, 0.7)',
                  boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), 0 0 30px rgba(255, 105, 180, 0.3)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {/* Waving Hello ASCII character */}
                <motion.pre
                  animate={{ y: [-3, 3, -3] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                  style={{
                    fontFamily: "'Courier New', Courier, monospace",
                    fontSize: '1rem',
                    lineHeight: '1.4',
                    color: '#ffc0cb',
                    textShadow: '0 0 10px rgba(255, 105, 180, 0.8)',
                    margin: '0 0 16px 0',
                    whiteSpace: 'pre',
                    textAlign: 'left',
                  }}
                >
{`(Hello)✋
        \\😜
          ((>
          /\\`}
                </motion.pre>

                {/* Decorative Heart Divider */}
                <div style={{ fontSize: '18px', color: '#ff69b4', margin: '8px 0 16px 0', opacity: 0.8 }}>
                  ── ✨ 💖 ✨ ──
                </div>

                {/* Cute Ribbon Character ASCII */}
                <motion.pre
                  animate={{ scale: [0.98, 1.02, 0.98] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  style={{
                    fontFamily: "'Courier New', Courier, monospace",
                    fontSize: '1.05rem',
                    lineHeight: '1.45',
                    color: '#ffd700',
                    textShadow: '0 0 12px rgba(255, 215, 0, 0.7)',
                    margin: 0,
                    whiteSpace: 'pre',
                    textAlign: 'left',
                  }}
                >
{`                    {\\_🎀
                    (.•.•.)
                    ()❤️()
                    ()-‘’-()
                    So cute 🥰`}
                </motion.pre>
              </motion.div>

              {/* Step 5 Right Side: Romantic Message Card */}
              <motion.div
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                style={{
                  flex: '1 1 340px',
                  maxWidth: '460px',
                  background: 'rgba(255, 255, 255, 0.95)',
                  borderRadius: '28px',
                  padding: '36px 30px',
                  border: '2px solid rgba(255, 182, 193, 0.8)',
                  boxShadow: '0 20px 60px rgba(212, 86, 122, 0.35), 0 0 30px rgba(255, 192, 203, 0.25)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '42px', marginBottom: '12px' }}>📷</div>
                <h3
                  style={{
                    fontFamily: "'Great Vibes', cursive",
                    color: '#d4567a',
                    fontSize: '2.5rem',
                    margin: '0 0 14px 0',
                    textShadow: '0 2px 8px rgba(212, 86, 122, 0.2)',
                  }}
                >
                  Celebrating Together
                </h3>
                <p
                  style={{
                    fontFamily: "'Dancing Script', cursive",
                    fontSize: '1.35rem',
                    color: '#442233',
                    lineHeight: '1.7',
                    margin: 0,
                    fontWeight: 600,
                  }}
                >
                  I really wish we could have celebrated your birthday together. I wanted to send you a gift, but I was scared because I didn’t know how you’d take it. But now I have your picture in front of me, and it’s like we’re celebrating together. I even zoomed in on your photo you look so beautiful.
                </p>
                <div style={{ marginTop: '16px', fontSize: '18px', color: '#d4567a', fontWeight: 600 }}>
                  🎀 So cute 🥰 🎀
                </div>
              </motion.div>
            </motion.div>
          )}

          {step === 6 && (
            <motion.div
              key="step-6"
              initial={{ opacity: 0, x: 120 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -120 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <VoiceNotePlayerCard
                onAudioEnded={() => {
                  if (isAutoPlaying) {
                    handleFinaleClick()
                  }
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Interactive Navigation Controls */}
        <div style={{ zIndex: 70, display: 'flex', gap: '16px', alignItems: 'center' }}>
          {step === 1 && (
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
          )}

          {step === 2 && (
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

              {/* Step 2 Next Button: Takes to Step 3 */}
              <button
                onClick={() => setStep(3)}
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
            </>
          )}

          {step === 3 && (
            <>
              {/* Step 3 Back Button: Takes to Step 2 */}
              <button
                onClick={() => setStep(2)}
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

              {/* Step 3 Next Button: Takes to Step 4 */}
              <button
                onClick={() => setStep(4)}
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
            </>
          )}

          {step === 4 && (
            <>
              {/* Step 4 Back Button: Takes to Step 3 */}
              <button
                onClick={() => setStep(3)}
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

              {/* Step 4 Next Button: Takes to Step 5 */}
              <button
                onClick={() => setStep(5)}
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
            </>
          )}

          {step === 5 && (
            <>
              {/* Step 5 Back Button: Takes to Step 4 */}
              <button
                onClick={() => setStep(4)}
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

              {/* Step 5 Next Button: Takes to Step 6 Voice Note */}
              <button
                onClick={() => setStep(6)}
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
                Next 🎙️
              </button>
            </>
          )}

          {step === 6 && (
            <>
              {/* Step 6 Back Button: Takes to Step 5 */}
              <button
                onClick={() => setStep(5)}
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

              {/* Step 6 Final Next Button: Takes to 3D Fireworks Finale View */}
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



