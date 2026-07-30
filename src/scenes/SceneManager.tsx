import IntroScene from './IntroScene'
import HeartAssemblyScene from './HeartAssemblyScene'
import HeartbeatScene from './HeartbeatScene'
import GardenScene from './GardenScene'
import CakeScene from './CakeScene'
import MessageScene from './MessageScene'
import GalleryScene from './GalleryScene'
import EndingScene from './EndingScene'

export default function SceneManager() {
  return (
    <>
      <IntroScene />
      <HeartAssemblyScene />
      <HeartbeatScene />
      <GardenScene />
      <CakeScene />
      <MessageScene />
      <GalleryScene />
      <EndingScene />
    </>
  )
}
