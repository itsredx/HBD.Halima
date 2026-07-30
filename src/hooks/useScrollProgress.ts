import { useScrollStore } from '../store/scrollStore'

export function useScrollProgress() {
  const progress = useScrollStore((s) => s.progress)
  return progress
}

export function useIsSceneActive(start: number, end: number): boolean {
  const progress = useScrollProgress()
  return progress >= start && progress <= end
}

export function useSceneProgress(start: number, end: number): number {
  const progress = useScrollProgress()
  if (progress < start) return 0
  if (progress > end) return 1
  return (progress - start) / (end - start)
}
