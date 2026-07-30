import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useScrollStore } from '../store/scrollStore'

// ── Romantic Letter Paragraph Text Array ─────────────────────────────────
const LETTER_PARAGRAPHS = [
  "Happy Birthday to the one who means the world to me. I don’t think I’ll ever have the right words to fully express how much you mean to me but I’ll try anyway.",
  "Thank you. Thank you for showing up in my life and staying. For the laughter, the late night talks, the silent understanding, and even the difficult conversations. Thank you for being real with me, for seeing me when I felt invisible, and for reminding me that I matter even on the days I forget.",
  "You’ve been my calm in the chaos, my steady when everything else feels shaky. You’ve taught me that love doesn’t always come with fireworks it can also be quiet, patient, and steady. And that’s exactly what you’ve been for me.",
  "You’re not just someone I care about you’re the person who changed the way I see the world, and myself.",
  "So today, I hope you feel just a fraction of the love you’ve given me. You deserve that and so much more. I hope this year brings you peace, joy, and everything you’ve quietly wished for when no one was listening.",
  "Happy Birthday. I’m so lucky I get to say I know you. And even luckier that I get to love you.",
]

// ── Scroll-Driven Handwriting Paragraph Reveal Component ─────────────────
function WritingParagraph({ text, pIndex, localProgress }: { text: string; pIndex: number; localProgress: number }) {
  const words = text.split(' ')

  // Evenly distribute 6 paragraphs so all 6 finish writing out by localProgress = 0.75
  const startThreshold = 0.02 + pIndex * 0.12
  const endThreshold = startThreshold + 0.12

  const rawPProgress = Math.max(0, Math.min(1, (localProgress - startThreshold) / (endThreshold - startThreshold)))
  const visibleWordsCount = Math.floor(rawPProgress * words.length)

  return (
    <p
      style={{
        margin: '0 0 28px 0',
        fontFamily: "'Dancing Script', 'Caveat', cursive",
        fontSize: '1.45rem',
        lineHeight: '1.75',
        color: '#442233',
        letterSpacing: '0.5px',
        wordSpacing: '2px',
        minHeight: '1.5em',
      }}
    >
      {words.map((word, i) => {
        const isVisible = i <= visibleWordsCount
        const isCurrentWord = i === visibleWordsCount && visibleWordsCount < words.length && rawPProgress > 0

        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              marginRight: '6px',
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? 'translateY(0)' : 'translateY(6px)',
              filter: isVisible ? 'none' : 'blur(4px)',
              transition: 'opacity 0.3s ease-out, transform 0.3s ease-out, filter 0.3s ease-out',
              position: 'relative',
            }}
          >
            {word}
            {isCurrentWord && (
              <span
                style={{
                  position: 'absolute',
                  right: '-4px',
                  bottom: '2px',
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#ff4d88',
                  boxShadow: '0 0 8px #ff4d88',
                }}
              />
            )}
          </span>
        )
      })}
    </p>
  )
}

// ── Full-Height Scroll 2D Letter Overlay ─────────────────────────────────
export default function LetterOverlay() {
  const progress = useScrollStore((s) => s.progress)
  const [minimized, setMinimized] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const [cardHeight, setCardHeight] = useState(1200)

  // Active starting from 3D paper expansion (~0.72) through 0.935 (fading out smoothly as Raindrop Gallery takes over)
  const isStickyVisible = progress >= 0.72 && progress <= 0.935

  // Local letter scroll progress (0.0 to 1.0)
  const localLetterProgress = Math.max(0, Math.min(1, (progress - 0.72) / 0.17))

  // Measure card height
  useEffect(() => {
    if (!cardRef.current) return
    const updateHeight = () => {
      if (cardRef.current) {
        setCardHeight(cardRef.current.offsetHeight)
      }
    }
    updateHeight()
    const observer = new ResizeObserver(updateHeight)
    observer.observe(cardRef.current)
    return () => observer.disconnect()
  }, [isStickyVisible])

  // Auto-unminimize when scrolling back into message section
  useEffect(() => {
    if (progress >= 0.72 && progress <= 0.88) {
      setMinimized(false)
    }
  }, [progress])

  if (!isStickyVisible) return null

  // Calculate full dynamic translation distance so card moves up from top to bottom
  const windowHeight = typeof window !== 'undefined' ? window.innerHeight : 800
  const maxTravel = Math.max(0, cardHeight - windowHeight + 180)
  const translateYPx = - (localLetterProgress * maxTravel)

  // Smooth fade out as Raindrop Gallery panel slides in at progress 0.915 -> 0.935
  const fadeOutOpacity = progress > 0.915 ? 1 - Math.min(1, (progress - 0.915) / 0.02) : 1

  return (
    <AnimatePresence>
      <div
        className="letter-overlay-wrapper"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 50,
          pointerEvents: 'none',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          paddingTop: '60px',
          opacity: fadeOutOpacity,
          background: `radial-gradient(circle at 50% 30%, rgba(255, 248, 252, ${0.85 * (1 - (minimized ? 1 : 0))}), rgba(255, 230, 240, ${0.75 * (1 - (minimized ? 1 : 0))}))`,
          backdropFilter: minimized ? 'none' : 'blur(12px)',
          WebkitBackdropFilter: minimized ? 'none' : 'blur(12px)',
          transition: 'backdrop-filter 0.4s, background 0.4s, opacity 0.3s ease-out',
          overflow: 'hidden',
        }}
      >
        {!minimized ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.88 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            style={{ width: 'min(92vw, 680px)', position: 'relative' }}
          >
            {/* Top Right View Finale Button */}
            <div style={{ position: 'fixed', top: '24px', right: '24px', zIndex: 60, pointerEvents: 'auto' }}>
              <button
                onClick={() => setMinimized(true)}
                style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  border: '1.5px solid rgba(255, 182, 193, 0.8)',
                  borderRadius: '24px',
                  padding: '8px 18px',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  color: '#d4567a',
                  cursor: 'pointer',
                  boxShadow: '0 4px 16px rgba(212, 86, 122, 0.15)',
                  backdropFilter: 'blur(8px)',
                  transition: 'transform 0.2s',
                }}
              >
                🎆 View 3D Finale
              </button>
            </div>

            {/* Standard HTML Div Wrapper for Hardware CSS Transform */}
            <div
              style={{
                transform: `translate3d(0px, ${translateYPx}px, 0px)`,
                willChange: 'transform',
                width: '100%',
              }}
            >
              {/* Parchment Letter Document Card */}
              <div
                ref={cardRef}
                style={{
                  width: '100%',
                  background: '#fffdfa',
                  borderRadius: '28px',
                  border: '2px solid rgba(255, 182, 193, 0.7)',
                  boxShadow: '0 24px 70px rgba(212, 86, 122, 0.22), 0 0 40px rgba(255, 228, 235, 0.6)',
                  padding: '48px 36px 44px 36px',
                  textAlign: 'center',
                  color: '#333',
                  position: 'relative',
                }}
              >
                {/* Wax Seal Header Icon */}
                <div
                  style={{
                    margin: '-72px auto 20px auto',
                    width: '68px',
                    height: '68px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #e60039, #cc1144)',
                    boxShadow: '0 6px 20px rgba(204, 17, 68, 0.4)',
                    color: '#ffffff',
                    fontSize: '34px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '3px solid #ffffff',
                  }}
                >
                  ❤️
                </div>

                {/* Romantic Greeting Title */}
                <h1
                  style={{
                    fontFamily: "'Great Vibes', 'Alex Brush', cursive",
                    color: '#d4567a',
                    fontSize: '3.2rem',
                    margin: '0 0 4px 0',
                    fontWeight: 400,
                    textShadow: '0 2px 8px rgba(212, 86, 122, 0.15)',
                  }}
                >
                  Dearest Halima
                </h1>

                <p style={{ fontSize: '0.85rem', color: '#aa7788', textTransform: 'uppercase', letterSpacing: '3px', marginBottom: '24px', fontWeight: 600 }}>
                  A Letter From The Heart ✨
                </p>

                {/* Gold Ribbon Divider */}
                <div style={{ width: '140px', height: '2px', background: 'linear-gradient(90deg, transparent, #ffd700, transparent)', margin: '0 auto 28px auto' }} />

                {/* Animated Handwriting Paragraphs */}
                <div
                  style={{
                    textAlign: 'left',
                    background: 'rgba(255, 245, 248, 0.5)',
                    padding: '32px 28px',
                    borderRadius: '24px',
                    border: '1px solid rgba(255, 182, 193, 0.35)',
                    marginBottom: '28px',
                  }}
                >
                  {LETTER_PARAGRAPHS.map((p, i) => (
                    <WritingParagraph key={i} text={p} pIndex={i} localProgress={localLetterProgress} />
                  ))}
                </div>

                {/* Footer Message */}
                <p style={{ fontFamily: "'Dancing Script', cursive", fontSize: '1.3rem', color: '#bbaacc', margin: 0 }}>
                  Scroll down to step into our memories ❤️
                </p>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Minimized Floating Button */
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            onClick={() => setMinimized(false)}
            style={{
              pointerEvents: 'auto',
              position: 'fixed',
              bottom: '36px',
              right: '36px',
              background: 'linear-gradient(135deg, #d4567a, #ff69b4)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '30px',
              padding: '14px 28px',
              fontSize: '1.05rem',
              fontWeight: 600,
              boxShadow: '0 12px 36px rgba(212, 86, 122, 0.5)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              zIndex: 60,
            }}
          >
            💌 Open Letter
          </motion.button>
        )}
      </div>
    </AnimatePresence>
  )
}
