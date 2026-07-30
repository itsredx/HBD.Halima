export function clampProgress(p: number): number {
  return Math.max(0, Math.min(1, p))
}

export function sceneProgress(progress: number, start: number, end: number): number {
  const clamped = clampProgress(progress)
  if (clamped < start) return 0
  if (clamped > end) return 1
  return (clamped - start) / (end - start)
}

export function smoothstep(t: number): number {
  return t * t * (3 - 2 * t)
}

export function smootherstep(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10)
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function range(start: number, end: number): [number, number] {
  return [start, end]
}
