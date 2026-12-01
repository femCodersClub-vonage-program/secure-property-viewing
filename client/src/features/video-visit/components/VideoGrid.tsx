import { MicOff } from 'lucide-react'
import { useEffect, useId, useRef, type Ref } from 'react'
import { ROLE_LABELS } from '../roles'
import type { VideoRole } from '../types'
import type { RemoteVideo } from '../videoClient'
import { gridClasses } from '../grid'

const tileClasses = 'aspect-video w-full overflow-hidden rounded-md bg-brand-secondary'

type TileProps = {
  label: string
  videoRef: Ref<HTMLDivElement>
  muted: boolean
  mirrored?: boolean
}

// Vonage puts the <video> inside the div. The label is real text, so everyone can read who is who
function VideoTile({ label, videoRef, muted, mirrored = false }: TileProps) {
  // A unique id per tile, so each figure is named by its own caption
  const captionId = useId()

  return (
    // aria-labelledby makes the name explicit: not every screen reader takes it from figcaption
    <figure aria-labelledby={captionId} className="flex flex-col gap-2">
      <div ref={videoRef} className={mirrored ? `${tileClasses} -scale-x-100` : tileClasses} />
      <div className="flex items-center gap-2 text-text-light">
        <figcaption id={captionId} className="font-body font-semibold">
          {label}
        </figcaption>
        {/* Outside the caption, so the video keeps the same name when someone mutes */}
        {muted && (
          <span className="flex">
            <MicOff aria-hidden="true" className="size-5" />
            <span className="sr-only">Muted</span>
          </span>
        )}
      </div>
    </figure>
  )
}

type RemoteTileProps = {
  video: RemoteVideo
  showRemote: (id: string, element: HTMLElement) => () => void
}

function RemoteVideoTile({ video, showRemote }: RemoteTileProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (ref.current === null) {
      return
    }
    // The cleanup unsubscribes, so StrictMode's second mount doesn't show the video twice
    return showRemote(video.id, ref.current)
  }, [video.id, showRemote])

  const label = video.role === undefined ? 'Participant' : ROLE_LABELS[video.role]
  return <VideoTile label={label} videoRef={ref} muted={video.muted} />
}

type Props = {
  ownRole: VideoRole | undefined
  ownVideoRef: Ref<HTMLDivElement>
  remotes: RemoteVideo[]
  showRemote: (id: string, element: HTMLElement) => () => void
  ownMuted: boolean
  /** The front camera looks like a mirror on our own screen only. */
  ownMirrored: boolean
}

function VideoGrid({ ownRole, ownVideoRef, remotes, showRemote, ownMuted, ownMirrored }: Props) {
  const ownLabel = ownRole === undefined ? 'You' : `You (${ROLE_LABELS[ownRole]})`
  // Our own video plus everyone else's
  const peopleCount = 1 + remotes.length

  return (
    // The columns depend on how many people are in the call
    <div className={`grid gap-4 ${gridClasses(peopleCount)}`}>
      <VideoTile label={ownLabel} videoRef={ownVideoRef} muted={ownMuted} mirrored={ownMirrored} />
      {remotes.map((video) => (
        <RemoteVideoTile key={video.id} video={video} showRemote={showRemote} />
      ))}
    </div>
  )
}

export default VideoGrid
