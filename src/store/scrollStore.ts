import { create } from 'zustand'

interface ScrollState {
  progress: number
  setProgress: (p: number) => void
  isFinaleViewActive: boolean
  setIsFinaleViewActive: (active: boolean) => void
  isAutoPlaying: boolean
  setIsAutoPlaying: (active: boolean) => void
  bgMusicVolume: number
  setBgMusicVolume: (volume: number) => void
  isVoicePlaying: boolean
  setIsVoicePlaying: (active: boolean) => void
}

export const useScrollStore = create<ScrollState>((set) => ({
  progress: 0,
  setProgress: (progress) =>
    set((state) => {
      if (Math.abs(state.progress - progress) < 0.001) return state
      return { progress }
    }),
  isFinaleViewActive: false,
  setIsFinaleViewActive: (isFinaleViewActive) => set({ isFinaleViewActive }),
  isAutoPlaying: false,
  setIsAutoPlaying: (isAutoPlaying) => set({ isAutoPlaying }),
  bgMusicVolume: 1.0,
  setBgMusicVolume: (bgMusicVolume) => set({ bgMusicVolume }),
  isVoicePlaying: false,
  setIsVoicePlaying: (isVoicePlaying) => set({ isVoicePlaying }),
}))

