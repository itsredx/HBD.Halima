import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useScrollStore } from '../store/scrollStore'

// ── Photo Memory Data Array ─────────────────────────────────────────────
interface PhotoItem {
  id: string
  src: string
  remark: string
  left?: string
  right?: string
  top: number
  rotation: number
}

const MEMORY_PHOTOS: PhotoItem[] = [
  {
    id: '7509',
    src: '/IMG_7509.JPG',
    remark: 'Every smile with you is a precious gift ✨',
    left: '6%',
    top: 480,
    rotation: -3,
  },
  {
    id: '7511',
    src: '/IMG_7511.JPG',
    remark: 'Forever thankful for your laugh ❤️',
    right: '6%',
    top: 680,
    rotation: 2.5,
  },
  {
    id: '7560',
    src: '/IMG_7560.JPG',
    remark: "A favorite memory I'll always treasure 🌸",
    left: '10%',
    top: 1050,
    rotation: 3,
  },
  {
    id: '7568',
    src: '/IMG_7568.JPG',
    remark: 'Your kindness lights up my entire world 💫',
    right: '8%',
    top: 1220,
    rotation: -2,
  },
  {
    id: '7571',
    src: '/IMG_7571.JPG',
    remark: 'The calm in my chaos, my steady home 💖',
    left: '7%',
    top: 1650,
    rotation: -3.5,
  },
  {
    id: '7574',
    src: '/IMG_7574.JPG',
    remark: 'Moments that make life truly beautiful 🌹',
    right: '10%',
    top: 1850,
    rotation: 2,
  },
  {
    id: '7577',
    src: '/IMG_7577.JPG',
    remark: 'Happy Birthday, my love. Forever & always 🎆',
    left: '50%',
    top: 2280,
    rotation: 0,
  },
]

// ── Single Graceful Raindrop Photo Card Component ────────────────────────
function RaindropPhotoCard({
  item,
  index,
  progress,
}: {
  item: PhotoItem
  index: number
  progress: number
}) {
  // Spaced-out drop intervals after post-slide pause
  // Panel sits stationary fullscreen from 0.905 to 0.920
  // Photos drop sequentially from 0.920 to 0.945
  const startP = 0.920 + index * 0.0035
  const stickP = startP + 0.0035

  const isDropped = progress >= startP
  const isStuck = progress >= stickP

  let rawDropRatio = 0
  if (progress >= stickP) {
    rawDropRatio = 1
  } else if (progress >= startP) {
    rawDropRatio = (progress - startP) / (stickP - startP)
  }

  // Smooth easeOutCubic curve for graceful raindrop falling
  const easedRatio = 1 - Math.pow(1 - rawDropRatio, 3)

  // Calculate vertical translation from offscreen top (-900px) down to stick point (0px)
  const translateY = isStuck ? 0 : (1 - easedRatio) * -950

  // Polaroid Card style positioning
  const positionStyle: React.CSSProperties = {
    position: 'absolute',
    top: `${item.top}px`,
    left: item.left ? (item.left === '50%' ? '50%' : item.left) : undefined,
    right: item.right,
    transform: item.left === '50%'
      ? `translate3d(-50%, ${translateY}px, 0) rotate(${item.rotation}deg)`
      : `translate3d(0, ${translateY}px, 0) rotate(${item.rotation}deg)`,
    opacity: isDropped ? Math.min(1, easedRatio * 2.2) : 0,
    transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
    width: 'min(88vw, 360px)',
    willChange: 'transform, opacity',
  }

  return (
    <div className="polaroid-card" style={positionStyle}>
      <div
        style={{
          background: '#ffffff',
          borderRadius: '20px',
          padding: '14px 14px 20px 14px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.45), 0 0 25px rgba(255, 105, 180, 0.25)',
          border: '2.5px solid rgba(255, 192, 203, 0.7)',
        }}
      >
        {/* Photo Image Frame */}
        <div
          style={{
            width: '100%',
            height: '260px',
            borderRadius: '14px',
            overflow: 'hidden',
            background: '#1a0d18',
          }}
        >
          <img
            src={item.src}
            alt="Memory"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        </div>

        {/* Handwritten Romantic Remark */}
        <p
          style={{
            margin: '14px 0 2px 0',
            fontFamily: "'Dancing Script', 'Caveat', cursive",
            fontSize: '1.35rem',
            color: '#d4567a',
            textAlign: 'center',
            lineHeight: '1.45',
            fontWeight: 600,
          }}
        >
          {item.remark}
        </p>
      </div>
    </div>
  )
}

// ── Fullscreen Slide-in Raindrop Gallery ─────────────────────────────────
export default function RaindropGallery() {
  const progress = useScrollStore((s) => s.progress)

  // Delay panel slide-in until after letter finishes completely (starts at 0.88)
  // Active up to 0.96 where CelebrationSection takes over
  const isVisible = progress >= 0.88 && progress <= 0.965

  // Panel slide animation from left (-100% to 0%) between 0.88 and 0.905
  const panelSlideRatio = Math.max(0, Math.min(1, (progress - 0.88) / 0.025))
  const panelTranslateX = (1 - panelSlideRatio) * -100

  // Dynamic scroll translation of gallery wall across drop section (0.92 to 0.96)
  const windowHeight = typeof window !== 'undefined' ? window.innerHeight : 800
  const maxScrollDistance = Math.max(0, 2850 - windowHeight + 240)
  
  const galleryScrollRatio = Math.max(0, Math.min(1, (progress - 0.92) / 0.04))
  const galleryTranslateY = - (galleryScrollRatio * maxScrollDistance)

  if (!isVisible) return null

  return (
    <AnimatePresence>
      <div
        className="raindrop-gallery-panel"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 55,
          pointerEvents: progress >= 0.905 ? 'auto' : 'none',
          transform: `translate3d(${panelTranslateX}%, 0, 0)`,
          transition: 'transform 0.2s ease-out',
          background: 'radial-gradient(circle at 50% 30%, rgba(35, 10, 25, 0.96), rgba(15, 5, 18, 0.97))',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          overflow: 'hidden',
        }}
      >
        {/* Floating Header Title */}
        <div
          style={{
            position: 'fixed',
            top: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 70,
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          <h2
            style={{
              fontFamily: "'Great Vibes', cursive",
              color: '#ffaacc',
              fontSize: '2.6rem',
              margin: 0,
              textShadow: '0 0 14px rgba(255, 105, 180, 0.6)',
            }}
          >
            Memories of Us ❤️
          </h2>
          <p
            style={{
              fontSize: '0.8rem',
              color: '#ff99bb',
              textTransform: 'uppercase',
              letterSpacing: '3px',
              margin: '4px 0 0 0',
            }}
          >
            Scroll to drop memories
          </p>
        </div>

        {/* Gallery Canvas Container translating upward on scroll */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate3d(0, ${galleryTranslateY}px, 0)`,
            transition: 'transform 0.12s ease-out',
            height: '2850px',
            width: '100%',
          }}
        >
          {MEMORY_PHOTOS.map((item, index) => (
            <RaindropPhotoCard key={item.id} item={item} index={index} progress={progress} />
          ))}
        </div>
      </div>
    </AnimatePresence>
  )
}
