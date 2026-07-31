import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import Lenis from 'lenis'
import { motion } from 'framer-motion'
import { useScrollStore } from './store/scrollStore'
import SceneManager from './scenes/SceneManager'
import CameraPath from './components/CameraPath'
import Effects from './effects/BloomEffect'
import Lighting from './effects/Lighting'
import LetterOverlay from './components/LetterOverlay'
import RaindropGallery from './components/RaindropGallery'
import CelebrationSection from './components/CelebrationSection'
import MusicPlayer from './components/MusicPlayer'
import AutoPlayController from './components/AutoPlayController'
import { sceneProgress, smoothstep } from './utils/transitions'

const SCENE_LABELS: { progress: number; label: string }[] = [
  { progress: 0.05, label: '✨' },
  { progress: 0.20, label: '❤️' },
  { progress: 0.34, label: '💓' },
  { progress: 0.47, label: '🌸' },
  { progress: 0.60, label: '🎂' },
  { progress: 0.74, label: '💌' },
  { progress: 0.90, label: '📸' },
  { progress: 0.97, label: '🎆' },
]

function ProgressBar() {
  const progress = useScrollStore((s) => s.progress)
  return <div className="progress-bar" style={{ transform: `scaleX(${progress})` }} />
}

function ProgressDots() {
  const progress = useScrollStore((s) => s.progress)
  return (
    <div className="progress-dots">
      {SCENE_LABELS.map(({ progress: p, label }) => (
        <div key={p} className={`dot ${progress >= p ? 'active' : ''}`} style={{ left: `${p * 100}%`, opacity: progress >= p - 0.03 ? 1 : 0.3 }}>
          {progress >= p - 0.03 && <span className="dot-label">{label}</span>}
        </div>
      ))}
    </div>
  )
}

function SceneTitle() {
  const progress = useScrollStore((s) => s.progress)
  const titles: [number, number, string][] = [
    [0.00, 0.12, 'The Beginning'],
    [0.12, 0.28, 'Heart Assembly'],
    [0.28, 0.40, 'Heartbeat'],
    [0.40, 0.54, 'Garden of Wonders'],
    [0.54, 0.66, 'Birthday Cake'],
    [0.66, 0.88, 'A Letter From The Heart'],
    [0.88, 0.96, 'Memories of Us'],
    [0.96, 1.00, 'Grand Celebration & Finale'],
  ]

  let currentTitle = ''
  let opacity = 0
  for (const [start, end, title] of titles) {
    const local = sceneProgress(progress, start, end)
    if (local > 0 && local < 1) {
      currentTitle = title
      const fadeIn = smoothstep(Math.min(local * 5, 1))
      const fadeOut = 1 - smoothstep(Math.max(0, (local - 0.7) / 0.3))
      opacity = Math.min(fadeIn, fadeOut) * 0.4
      break
    }
  }
  return (
    <motion.div className="scene-title" animate={{ opacity }} style={{ pointerEvents: 'none' }}>
      {currentTitle}
    </motion.div>
  )
}

function ScrollHint() {
  const progress = useScrollStore((s) => s.progress)
  if (progress > 0.08) return null
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.8 }}
      style={{
        position: 'fixed',
        bottom: '48px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 40,
        textAlign: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          border: '1.5px solid rgba(255, 182, 193, 0.8)',
          borderRadius: '30px',
          padding: '10px 24px',
          boxShadow: '0 10px 30px rgba(212, 86, 122, 0.25), 0 0 20px rgba(255, 105, 180, 0.2)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#d4567a', textTransform: 'uppercase', letterSpacing: '2px' }}>
          HAPPY BIRTHDAY HALIMA ❤️
        </span>
        <span style={{ fontSize: '0.8rem', color: '#aa6688' }}>•</span>
        <motion.span
          animate={{ y: [0, 4, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          style={{ fontSize: '0.85rem', fontWeight: 600, color: '#aa6688' }}
        >
          Scroll Down To Begin ↓
        </motion.span>
      </div>
    </motion.div>
  )
}

export default function App() {
  const setProgress = useScrollStore((s) => s.setProgress)
  const isFinaleViewActive = useScrollStore((s) => s.isFinaleViewActive)
  const setIsFinaleViewActive = useScrollStore((s) => s.setIsFinaleViewActive)
  const [lenisInstance, setLenisInstance] = useState<any>(null)

  useEffect(() => {
    const totalHeight = window.innerHeight * 24
    const content = document.getElementById('scroll-content')
    if (content) content.style.height = `${totalHeight}px`

    const lenis = new Lenis({
      duration: 1.8,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })

    setLenisInstance(lenis)

    lenis.on('scroll', (e: any) => {
      const progress = e.progress ?? (e.limit > 0 ? e.scroll / e.limit : 0)
      setProgress(Math.min(1, Math.max(0, progress)))
    })

    let rafId: number
    function animate(time: number) {
      lenis.raf(time)
      rafId = requestAnimationFrame(animate)
    }
    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [setProgress])

  return (
    <div className="app-container">
      <div id="scroll-content" />

      {/* Animated 3D World Canvas Wrapper Container */}
      <motion.div
        className="canvas-wrapper"
        animate={
          isFinaleViewActive
            ? {
                width: '70vw',
                height: '70vh',
                borderRadius: '36px',
                top: '50%',
                left: '50%',
                x: '-50%',
                y: '-50%',
                boxShadow: '0 24px 80px rgba(255, 105, 180, 0.5), 0 0 50px rgba(255, 192, 203, 0.4)',
                border: '3px solid rgba(255, 182, 193, 0.7)',
              }
            : {
                width: '100vw',
                height: '100vh',
                borderRadius: '0px',
                top: '0%',
                left: '0%',
                x: '0%',
                y: '0%',
                boxShadow: 'none',
                border: '0px solid transparent',
              }
        }
        transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: 'fixed',
          zIndex: 1,
          overflow: 'hidden',
        }}
      >
        <Canvas
          camera={{ position: [0, 2, 12], fov: 60, near: 0.1, far: 100 }}
          gl={{ antialias: true, toneMapping: 3, toneMappingExposure: 1.5 }}
        >
          <CameraPath />
          <SceneManager />
          <Effects />
          <Lighting />
        </Canvas>
      </motion.div>

      {/* Floating Return Button in 3D Fireworks View */}
      {isFinaleViewActive && (
        <>
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              position: 'fixed',
              top: '24px',
              right: '24px',
              zIndex: 90,
              pointerEvents: 'auto',
            }}
          >
            <button
              onClick={() => setIsFinaleViewActive(false)}
              style={{
                background: 'linear-gradient(135deg, #d4567a, #ff69b4)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '30px',
                padding: '12px 24px',
                fontSize: '0.95rem',
                fontWeight: 600,
                boxShadow: '0 8px 24px rgba(212, 86, 122, 0.4), 0 0 16px rgba(255, 105, 180, 0.3)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backdropFilter: 'blur(8px)',
              }}
            >
              🎬 Return to Celebration Videos
            </button>
          </motion.div>

          {/* Created by Red X Link */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              position: 'fixed',
              bottom: '65px',
              right: '24px',
              zIndex: 90,
              pointerEvents: 'auto',
            }}
          >
            <a
              href="https://red-x.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: '1.5px solid rgba(255, 182, 193, 0.8)',
                borderRadius: '20px',
                padding: '8px 16px',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: '#d4567a',
                textDecoration: 'none',
                boxShadow: '0 8px 20px rgba(212, 86, 122, 0.25)',
                transition: 'transform 0.2s',
              }}
            >
              Created by <span style={{ color: '#ff1493', fontWeight: 700 }}>Red X</span> 🚀
            </a>
          </motion.div>
        </>
      )}



      <MusicPlayer />
      <ProgressBar />
      <ProgressDots />
      <SceneTitle />
      <ScrollHint />
      <LetterOverlay />
      <RaindropGallery />
      <CelebrationSection />
      <AutoPlayController lenis={lenisInstance} />
    </div>
  )
}







