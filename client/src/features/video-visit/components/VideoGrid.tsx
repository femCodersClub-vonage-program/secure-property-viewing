import { MicOff } from 'lucide-react'
import { useEffect, useId, useRef, type Ref } from 'react'
import { ROLE_LABELS } from '../roles'
import type { VideoRole } from '../types'
import type { RemoteVideo } from '../videoClient'
import { gridClasses } from '../grid'

/** How large a video is: all the same, the agency's when it shows the property, or the others beside it. */
type TileSize = 'regular' | 'featured' | 'thumbnail'

const figureClasses: Record<TileSize, string> = {
  regular: 'flex flex-col gap-2',
  // First on screen even when it isn't first in the page, so our own video never moves in the DOM
  featured: 'order-first col-span-3 flex flex-col gap-2 sm:col-span-1 sm:row-span-3',
  thumbnail: 'flex flex-col gap-1 sm:gap-2',
}

const videoClasses: Record<TileSize, string> = {
  regular: 'aspect-video w-full overflow-hidden rounded-md bg-brand-secondary',
  // Upright, like the phone the agency films with, so its video fills the tile
  featured:
    'aspect-4/5 max-h-svh w-full overflow-hidden rounded-md bg-brand-secondary sm:aspect-auto sm:min-h-80 sm:flex-1 lg:min-h-128',
  thumbnail: 'aspect-video w-full overflow-hidden rounded-sm bg-brand-secondary sm:rounded-md',
}

const labelClasses: Record<TileSize, string> = {
  regular: 'font-body font-semibold',
  featured: 'font-body font-semibold',
  thumbnail: 'font-body text-sm font-semibold sm:text-base',
}

type TileProps = {
  label: string
  videoRef: Ref<HTMLDivElement>
  muted: boolean
  size: TileSize
  mirrored?: boolean
}

// Vonage puts the <video> inside the div. The label is real text, so everyone can read who is who
function VideoTile({ label, videoRef, muted, size, mirrored = false }: TileProps) {
  // A unique id per tile, so each figure is named by its own label
  const labelId = useId()

  return (
    // aria-labelledby points at the label alone, so the video keeps the same name when someone mutes
    <figure aria-labelledby={labelId} className={figureClasses[size]}>
      <div
        ref={videoRef}
        className={mirrored ? `${videoClasses[size]} -scale-x-100` : videoClasses[size]}
      />
      {/* flex-wrap: on a narrow thumbnail the muted icon goes under the label instead of over the next one */}
      <figcaption className="flex flex-wrap items-center gap-x-2 text-text-light">
        <span id={labelId} className={labelClasses[size]}>
          {label}
        </span>
        {muted && (
          <span className="flex">
            <MicOff aria-hidden="true" className="size-5" />
            <span className="sr-only">Muted</span>
          </span>
        )}
      </figcaption>
    </figure>
  )
}

type RemoteTileProps = {
  video: RemoteVideo
  showRemote: (id: string, element: HTMLElement) => () => void
  size: TileSize
}

function RemoteVideoTile({ video, showRemote, size }: RemoteTileProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (ref.current === null) {
      return
    }
    // The cleanup unsubscribes, so StrictMode's second mount doesn't show the video twice
    return showRemote(video.id, ref.current)
  }, [video.id, showRemote])

  const label = video.role === undefined ? 'Participant' : ROLE_LABELS[video.role]
  return <VideoTile label={label} videoRef={ref} muted={video.muted} size={size} />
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
  // The agency shows the property, so its video is the large one once someone else is in the call
  const featuredId =
    peopleCount < 2
      ? undefined
      : ownRole === 'AGENCY'
        ? 'own'
        : remotes.find((video) => video.role === 'AGENCY')?.id
  const sizeOf = (id: string): TileSize =>
    featuredId === undefined ? 'regular' : id === featuredId ? 'featured' : 'thumbnail'

  return (
    // Every video stays in this one grid, only its classes change: moving our own tile to another
    // element would leave Vonage's video behind in the old one
    <div className={`grid ${gridClasses(peopleCount, featuredId !== undefined)}`}>
      <VideoTile
        label={ownLabel}
        videoRef={ownVideoRef}
        muted={ownMuted}
        mirrored={ownMirrored}
        size={sizeOf('own')}
      />
      {remotes.map((video) => (
        <RemoteVideoTile
          key={video.id}
          video={video}
          showRemote={showRemote}
          size={sizeOf(video.id)}
        />
      ))}
    </div>
  )
}

export default VideoGrid
