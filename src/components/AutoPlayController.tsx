import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useScrollStore } from '../store/scrollStore'

// ── Auto Play Controller Component ──────────────────────────────────────
interface AutoPlayControllerProps {
  lenis: any
}

export default function AutoPlayController({ lenis }: AutoPlayControllerProps) {
  const isAutoPlaying = useScrollStore((s) => s.isAutoPlaying)
  const setIsAutoPlaying = useScrollStore((s) => s.setIsAutoPlaying)
  const progress = useScrollStore((s) => s.progress)
  const isFinaleViewActive = useScrollStore((s) => s.isFinaleViewActive)

  // Smooth scroll auto-advance loop
  useEffect(() => {
    if (!isAutoPlaying || isFinaleViewActive) return

    let animationFrameId: number

    const stepAutoScroll = () => {
      const currentProg = useScrollStore.getState().progress

      // Stop auto-play when reaching finale section (0.96+)
      if (currentProg >= 0.99) {
        return
      }

      const totalHeight = Math.max(
        1,
        (document.getElementById('scroll-content')?.offsetHeight || window.innerHeight * 24) -
          window.innerHeight,
      )

      // Get exact current pixel position or calculate from progress
      const rawScroll = window.scrollY || document.documentElement.scrollTop || currentProg * totalHeight

      // ── Per-Scene Auto-Play Speed Controls (Higher = Faster, Lower = Slower) ──
      let speedFactor = 4.0

      if (currentProg < 0.12) {
        speedFactor = 4.5 // Scene 1: The Beginning (Intro)
      } else if (currentProg < 0.28) {
        speedFactor = 4.0 // Scene 2: Heart Assembly
      } else if (currentProg < 0.40) {
        speedFactor = 3.5 // Scene 3: Heartbeat
      } else if (currentProg < 0.54) {
        speedFactor = 4.0 // Scene 4: Garden of Wonders
      } else if (currentProg < 0.66) {
        speedFactor = 4.0 // Scene 5: Birthday Cake
      } else if (currentProg < 0.88) {
        speedFactor = 4 // Scene 6: A Letter From The Heart (Separate Letter Speed)
      } else if (currentProg <= 0.96) {
        speedFactor = 3.5 // Scene 7: Memories of Us (Separate Raindrop Gallery Speed)
      }

      const nextScroll = rawScroll + 3.0 * speedFactor

      // 1. Advance window scroll directly
      window.scrollTo(0, nextScroll)

      // 2. Advance Lenis scroll if available
      if (lenis) {
        lenis.scrollTo(nextScroll, { immediate: true })
      }

      // 3. Immediately update scrollStore progress
      const calculatedProg = Math.min(1, Math.max(0, nextScroll / totalHeight))
      useScrollStore.getState().setProgress(calculatedProg)

      animationFrameId = requestAnimationFrame(stepAutoScroll)
    }

    animationFrameId = requestAnimationFrame(stepAutoScroll)

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId)
    }
  }, [isAutoPlaying, isFinaleViewActive, lenis])

  // Turn off auto-play if finale view activates
  useEffect(() => {
    if (isFinaleViewActive && isAutoPlaying) {
      setIsAutoPlaying(false)
    }
  }, [isFinaleViewActive, isAutoPlaying, setIsAutoPlaying])

  const toggleAutoPlay = () => {
    const nextState = !isAutoPlaying
    setIsAutoPlaying(nextState)

    if (nextState) {
      // Kickstart immediate scroll jump of 10px to wake up Lenis/window scroll listeners
      const currentScroll = window.scrollY || document.documentElement.scrollTop || 0
      const targetScroll = Math.max(10, currentScroll + 10)
      window.scrollTo(0, targetScroll)
      if (lenis) {
        lenis.scrollTo(targetScroll, { immediate: true })
      }
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.5 }}
      style={{
        position: 'fixed',
        bottom: '36px',
        left: '24px',
        zIndex: 90,
        pointerEvents: 'auto',
      }}
    >
      <motion.button
        onClick={toggleAutoPlay}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        style={{
          background: isAutoPlaying
            ? 'linear-gradient(135deg, #ff1493, #d4567a)'
            : 'rgba(255, 255, 255, 0.92)',
          color: isAutoPlaying ? '#ffffff' : '#d4567a',
          border: '1.5px solid rgba(255, 182, 193, 0.85)',
          borderRadius: '30px',
          padding: '12px 24px',
          fontSize: '0.92rem',
          fontWeight: 700,
          boxShadow: isAutoPlaying
            ? '0 10px 30px rgba(255, 20, 147, 0.5), 0 0 20px rgba(255, 105, 180, 0.4)'
            : '0 8px 24px rgba(212, 86, 122, 0.25)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          transition: 'background 0.3s, color 0.3s, box-shadow 0.3s',
        }}
      >
        <span>{isAutoPlaying ? '⏸️' : '✨'}</span>
        <span>{isAutoPlaying ? 'Auto-Playing... (Tap to Pause)' : 'Sit Back & Relax (Auto Play) ❤️'}</span>
      </motion.button>
    </motion.div>
  )
}
