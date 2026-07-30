import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing'
import { useScrollStore } from '../store/scrollStore'
import { sceneProgress } from '../utils/transitions'

export default function Effects() {
  const progress = useScrollStore((s) => s.progress)
  const finaleProgress = sceneProgress(progress, 0.90, 1)

  return (
    <EffectComposer>
      <Bloom
        intensity={1 + finaleProgress * 1.5}
        luminanceThreshold={0.3}
        luminanceSmoothing={0.9}
      />
      <ChromaticAberration
        offset={[0.0015 * finaleProgress, 0.0015 * finaleProgress]}
      />
    </EffectComposer>
  )
}
