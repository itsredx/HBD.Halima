import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useScrollStore } from '../store/scrollStore'

// ── Romantic Playlist Data ──────────────────────────────────────────────
interface Track {
  id: string
  title: string
  artist: string
  src: string
}

const PLAYLIST: Track[] = [
  { id: '1', title: 'Dandelions', artist: 'Ruth B.', src: '/song_1.mp3' },
  { id: '2', title: 'Perfect Duet', artist: 'Ed Sheeran & Beyoncé', src: '/song_2.mp3' },
  { id: '3', title: 'At My Worst', artist: 'Pink Sweat$ ft. Kehlani', src: '/song_3.mp3' },
  { id: '4', title: 'Helplessly', artist: 'Tatiana Manaois', src: '/song_4.mp3' },
  { id: '5', title: 'Surrender', artist: 'Natalie Taylor', src: '/song_5.mp3' },
]

// ── Floating Romantic Playlist Music Player Component ────────────────────
export default function MusicPlayer() {
  const [trackIndex, setTrackIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const bgMusicVolume = useScrollStore((s) => s.bgMusicVolume)
  const isVoicePlaying = useScrollStore((s) => s.isVoicePlaying)
  const wasPlayingBeforeVoiceRef = useRef(false)

  const currentTrack = PLAYLIST[trackIndex]

  // ── Voice Note Pause/Resume Handler ──────────────────────────────────────
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    if (isVoicePlaying) {
      if (isPlaying && !audio.paused) {
        wasPlayingBeforeVoiceRef.current = true
        audio.pause()
      }
    } else {
      if (wasPlayingBeforeVoiceRef.current && isPlaying) {
        wasPlayingBeforeVoiceRef.current = false
        audio.play().catch(() => {})
      }
    }
  }, [isVoicePlaying, isPlaying])

  // ── Smooth Volume Adjustment for Background Music Ducking ───────────────
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const targetVolume = bgMusicVolume
    const step = 0.05
    const intervalTime = 30

    const interval = setInterval(() => {
      if (!audio) {
        clearInterval(interval)
        return
      }
      const diff = targetVolume - audio.volume
      if (Math.abs(diff) <= step) {
        audio.volume = targetVolume
        clearInterval(interval)
      } else {
        audio.volume += diff > 0 ? step : -step
      }
    }, intervalTime)

    return () => clearInterval(interval)
  }, [bgMusicVolume])

  // ── Autoplay on mount & initial interaction ─────────────────────────────
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    let hasStarted = false

    const handleInteraction = () => {
      if (hasStarted || !audioRef.current) return

      audioRef.current
        .play()
        .then(() => {
          hasStarted = true
          setIsPlaying(true)
          cleanup()
        })
        .catch(() => {
          // Playback blocked or failed
        })
    }

    const cleanup = () => {
      window.removeEventListener('click', handleInteraction, true)
      window.removeEventListener('pointerdown', handleInteraction, true)
      window.removeEventListener('touchstart', handleInteraction, true)
      window.removeEventListener('keydown', handleInteraction, true)
      window.removeEventListener('wheel', handleInteraction, true)
      window.removeEventListener('scroll', handleInteraction, true)
    }

    // 1. Attempt direct autoplay
    audio
      .play()
      .then(() => {
        hasStarted = true
        setIsPlaying(true)
      })
      .catch(() => {
        // 2. Attach listeners for initial scroll, click, touch, wheel, key interaction
        window.addEventListener('click', handleInteraction, { capture: true, passive: true })
        window.addEventListener('pointerdown', handleInteraction, { capture: true, passive: true })
        window.addEventListener('touchstart', handleInteraction, { capture: true, passive: true })
        window.addEventListener('keydown', handleInteraction, { capture: true, passive: true })
        window.addEventListener('wheel', handleInteraction, { capture: true, passive: true })
        window.addEventListener('scroll', handleInteraction, { capture: true, passive: true })
      })

    return () => {
      cleanup()
    }
  }, [])

  // ── Sync audio when track changes ────────────────────────────────────
  useEffect(() => {
    if (!audioRef.current) return
    audioRef.current.playbackRate = 1.0
    audioRef.current.load()
    audioRef.current.playbackRate = 1.0
    if (isPlaying && !isVoicePlaying) {
      audioRef.current.play().catch(() => { /* Autoplay fallback */ })
    }
  }, [trackIndex, isPlaying, isVoicePlaying])

  const togglePlay = () => {
    if (!audioRef.current) return
    if (isPlaying) {
      wasPlayingBeforeVoiceRef.current = false
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      setIsPlaying(true)
      if (!isVoicePlaying) {
        audioRef.current.play().then(() => setIsPlaying(true))
      } else {
        wasPlayingBeforeVoiceRef.current = true
      }
    }
  }

  const toggleMute = () => {
    if (!audioRef.current) return
    audioRef.current.muted = !isMuted
    setIsMuted(!isMuted)
  }

  const nextTrack = () => {
    setTrackIndex((prev) => (prev + 1) % PLAYLIST.length)
    setIsPlaying(true)
  }

  const prevTrack = () => {
    setTrackIndex((prev) => (prev - 1 + PLAYLIST.length) % PLAYLIST.length)
    setIsPlaying(true)
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: '24px',
        left: '24px',
        zIndex: 100,
        pointerEvents: 'auto',
      }}
    >
      <audio
        ref={audioRef}
        src={currentTrack.src}
        onEnded={nextTrack}
      />

      <motion.div
        whileHover={{ scale: 1.03 }}
        style={{
          background: 'rgba(255, 255, 255, 0.92)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          border: '1.5px solid rgba(255, 182, 193, 0.85)',
          borderRadius: '30px',
          padding: '8px 18px',
          boxShadow: '0 8px 24px rgba(212, 86, 122, 0.22), 0 0 16px rgba(255, 105, 180, 0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        {/* Animated Vinyl / Music Icon */}
        <motion.div
          animate={isPlaying && !isVoicePlaying ? { rotate: 360 } : { rotate: 0 }}
          transition={isPlaying && !isVoicePlaying ? { duration: 4, repeat: Infinity, ease: 'linear' } : {}}
          onClick={togglePlay}
          style={{
            fontSize: '1.35rem',
            lineHeight: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying && !isVoicePlaying ? '🎵' : '🎼'}
        </motion.div>

        {/* Current Track & Artist Display */}
        <div
          onClick={togglePlay}
          style={{
            display: 'flex',
            flexDirection: 'column',
            cursor: 'pointer',
            minWidth: '150px',
            maxWidth: '200px',
          }}
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={currentTrack.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              style={{
                fontSize: '0.82rem',
                fontWeight: 700,
                color: '#d4567a',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {currentTrack.artist} – {currentTrack.title}
            </motion.span>
          </AnimatePresence>
          <span style={{ fontSize: '0.65rem', color: '#885566', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Track {trackIndex + 1} of {PLAYLIST.length} • {isVoicePlaying ? 'Paused for voice 🎙️' : isPlaying ? 'Playing ♪' : 'Paused'}
          </span>
        </div>

        {/* Previous Track Button */}
        <button
          onClick={prevTrack}
          style={{
            background: 'transparent',
            border: 'none',
            fontSize: '1.1rem',
            cursor: 'pointer',
            padding: '2px',
            lineHeight: 1,
            opacity: 0.85,
            transition: 'transform 0.15s',
          }}
          title="Previous Song"
        >
          ⏮️
        </button>

        {/* Next Track Button */}
        <button
          onClick={nextTrack}
          style={{
            background: 'transparent',
            border: 'none',
            fontSize: '1.1rem',
            cursor: 'pointer',
            padding: '2px',
            lineHeight: 1,
            opacity: 0.85,
            transition: 'transform 0.15s',
          }}
          title="Next Song"
        >
          ⏭️
        </button>

        {/* Mute Toggle Button */}
        <button
          onClick={toggleMute}
          style={{
            background: 'transparent',
            border: 'none',
            fontSize: '1rem',
            cursor: 'pointer',
            padding: '2px',
            lineHeight: 1,
            opacity: 0.8,
          }}
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? '🔇' : '🔊'}
        </button>
      </motion.div>
    </div>
  )
}
