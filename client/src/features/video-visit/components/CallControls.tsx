import { Mic, MicOff, PhoneOff, SwitchCamera, Video, VideoOff } from 'lucide-react'
import { Button } from '../../../components/ui'

type Props = {
  microphoneOn: boolean
  cameraOn: boolean
  onToggleMicrophone: () => void
  onToggleCamera: () => void
  canSwitchCamera: boolean
  frontCameraOn: boolean
  onToggleFrontCamera: () => void
  onHangUp: () => void
}

function CallControls({
  microphoneOn,
  cameraOn,
  onToggleMicrophone,
  onToggleCamera,
  canSwitchCamera,
  frontCameraOn,
  onToggleFrontCamera,
  onHangUp,
}: Props) {
  return (
    // sticky keeps the buttons in reach on a phone; flex-wrap keeps them usable at 320 px.
    // -mx-4 px-4 stretches the background over the page padding, so no video shows at the sides
    <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap justify-center gap-3 bg-surface-page px-4 py-3">
      <Button
        variant="secondary"
        shape="pill"
        aria-pressed={!microphoneOn}
        onClick={onToggleMicrophone}
      >
        {microphoneOn ? <Mic aria-hidden="true" /> : <MicOff aria-hidden="true" />}
        Mute
      </Button>
      <Button variant="secondary" shape="pill" aria-pressed={!cameraOn} onClick={onToggleCamera}>
        {cameraOn ? <Video aria-hidden="true" /> : <VideoOff aria-hidden="true" />}
        Camera off
      </Button>
      {canSwitchCamera && (
        <Button
          variant={frontCameraOn ? 'primary' : 'secondary'}
          shape="pill"
          aria-pressed={frontCameraOn}
          onClick={onToggleFrontCamera}
        >
          <SwitchCamera aria-hidden="true" />
          Front camera
        </Button>
      )}
      <Button variant="danger" shape="pill" onClick={onHangUp}>
        <PhoneOff aria-hidden="true" />
        Hang up
      </Button>
    </div>
  )
}

export default CallControls
