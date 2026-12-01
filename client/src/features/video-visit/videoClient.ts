// The only file that talks to Vonage. The rest of the feature uses joinVideoCall(),
// so tests mock this file instead of the whole SDK
import type OT from '@vonage/client-sdk-video'
import { findCameraPair, type CameraPair } from './cameras'
import { roleFromConnectionData } from './roles'
import type { VideoRole, VideoToken } from './types'

// Our own buttons and labels replace Vonage's default ones, and each video fills its tile
const VIDEO_PROPERTIES = {
  insertMode: 'append',
  width: '100%',
  height: '100%',
  showControls: false,
} as const satisfies OT.WidgetProperties

// The agency shows the property: rear camera if there is one, and not mirrored on its own screen
const AGENCY_CAMERA = {
  facingMode: 'environment',
  mirror: false,
} as const satisfies OT.PublisherProperties

/** Someone else in the call. `role` is undefined if their connection data has no known role. */
export type RemoteVideo = {
  id: string
  role: VideoRole | undefined
  muted: boolean
}

/** What the call tells the screen. */
export type VideoCallEvents = {
  onRemoteJoined: (video: RemoteVideo) => void
  onRemoteLeft: (id: string) => void
  onPermissionsDenied: () => void
  onReconnecting: () => void
  onReconnected: () => void
  onDisconnected: () => void
  onMediaFailed: () => void
  onRemoteAudioChanged: (id: string, muted: boolean) => void
  onCameraSwitchAvailable: () => void
}

/** What the screen can do with the call. */
export type VideoCall = {
  showRemote: (id: string, element: HTMLElement) => () => void
  setMicrophone: (on: boolean) => void
  setCamera: (on: boolean) => void
  /** Rejects if the camera can't be changed. */
  setFrontCamera: (on: boolean) => Promise<void>
  leave: () => void
}

/** Joins the session, publishes camera and microphone into `ownVideo`, and reports what happens. */
export async function joinVideoCall(
  access: VideoToken,
  ownVideo: HTMLElement,
  events: VideoCallEvents,
): Promise<VideoCall> {
  // Dynamic import: Vite puts the SDK in its own file, downloaded only by the room page
  const { default: Video } = await import('@vonage/client-sdk-video')
  const session = Video.initSession(access.applicationId, access.sessionId)
  // Videos that arrived and wait for their tile, by id
  const streams = new Map<string, OT.Stream>()

  // Listeners go before connect(), so no event is missed
  session.on('streamCreated', ({ stream }) => {
    streams.set(stream.streamId, stream)
    events.onRemoteJoined({
      id: stream.streamId,
      role: roleFromConnectionData(stream.connection.data),
      muted: !stream.hasAudio,
    })
  })
  session.on('streamPropertyChanged', (event) => {
    if (event.changedProperty === 'hasAudio') {
      events.onRemoteAudioChanged(event.stream.streamId, !event.newValue)
    }
  })
  session.on('streamDestroyed', ({ stream }) => {
    streams.delete(stream.streamId)
    events.onRemoteLeft(stream.streamId)
  })
  session.on('sessionReconnecting', events.onReconnecting)
  session.on('sessionReconnected', events.onReconnected)
  session.on('sessionDisconnected', events.onDisconnected)

  // Throws if the token is not valid, and the hook shows the error
  await session.connect.promise(access.token)

  // Any failure to start or send the camera and microphone, such as no camera found.
  // A denied permission also comes through accessDenied, and the hook lets that one win
  const reportMediaFailure = (error?: OT.OTError | null) => {
    if (error) {
      events.onMediaFailed()
    }
  }

  // The browser asks for camera and microphone here. If they're denied, the screen explains how to allow them
  const publisherProperties =
    access.role === 'AGENCY' ? { ...VIDEO_PROPERTIES, ...AGENCY_CAMERA } : VIDEO_PROPERTIES
  const publisher = Video.initPublisher(ownVideo, publisherProperties, reportMediaFailure)
  publisher.on('accessDenied', events.onPermissionsDenied)
  // Filled once the camera runs, and only for the agency on a device with front and rear cameras
  let cameras: CameraPair | undefined
  async function offerCameraSwitch() {
    try {
      cameras = await findCameraPair(publisher.getVideoSource().deviceId)
    } catch {
      return // Without the list of cameras there is no switch, and the call goes on
    }
    if (cameras !== undefined) {
      events.onCameraSwitchAvailable()
    }
  }

  session.publish(publisher, (error) => {
    reportMediaFailure(error)
    if (!error && access.role === 'AGENCY') {
      void offerCameraSwitch()
    }
  })

  return {
    showRemote(id, element) {
      const stream = streams.get(id)
      if (stream === undefined) {
        return () => {}
      }
      const subscriber = session.subscribe(stream, element, VIDEO_PROPERTIES)
      return () => session.unsubscribe(subscriber)
    },
    setMicrophone(on) {
      publisher.publishAudio(on)
    },
    setCamera(on) {
      publisher.publishVideo(on)
    },
    async setFrontCamera(on) {
      if (cameras !== undefined) {
        await publisher.setVideoSource(on ? cameras.front : cameras.rear)
      }
    },
    leave() {
      void session.disconnect() // `void`: we don't wait, the page already shows "hung up"
    },
  }
}
