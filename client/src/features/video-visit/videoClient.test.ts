import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { VideoToken } from './types'
import { joinVideoCall, type VideoCallEvents } from './videoClient'

type Listener = (event: unknown) => void

// A small fake of the SDK, only with what videoClient.ts uses. It keeps the listeners,
// so each test can fire what Vonage would
const sdk = vi.hoisted(() => {
  const sessionListeners = new Map<string, Listener>()
  const publisherListeners = new Map<string, Listener>()
  const subscriber = { id: 'subscriber-1' }
  const session = {
    on: vi.fn((name: string, listener: Listener) => {
      sessionListeners.set(name, listener)
    }),
    connect: { promise: vi.fn(async () => session) },
    publish: vi.fn((_publisher: object, _callback: (error?: Error) => void) => {}),
    subscribe: vi.fn(() => subscriber),
    unsubscribe: vi.fn(),
    disconnect: vi.fn(async () => {}),
  }
  const publisher = {
    on: vi.fn((name: string, listener: Listener) => {
      publisherListeners.set(name, listener)
    }),
    publishAudio: vi.fn(),
    publishVideo: vi.fn(),
    getVideoSource: vi.fn(() => ({ deviceId: 'rear-1' })),
    setVideoSource: vi.fn(async (_deviceId: string) => {}),
  }
  return {
    sessionListeners,
    publisherListeners,
    session,
    publisher,
    subscriber,
    initSession: vi.fn(() => session),
    initPublisher: vi.fn(
      (
        _element: HTMLElement,
        _properties: object,
        _callback: (error?: { name: string; message: string } | null) => void,
      ) => publisher,
    ),
  }
})

// The dynamic import() in videoClient.ts gets this fake too
vi.mock('@vonage/client-sdk-video', () => ({
  default: { initSession: sdk.initSession, initPublisher: sdk.initPublisher },
}))

// What everyone publishes with, whatever their role
const roomProperties = {
  insertMode: 'append',
  width: '100%',
  height: '100%',
  showControls: false,
}

const access: VideoToken = {
  applicationId: 'app-1',
  sessionId: 'session-1',
  token: 'video-token-1',
  role: 'VISITOR',
  closesAt: new Date('2026-11-23T10:45:00Z'),
}

// A stream as the SDK sends it: the server put the role in the connection data
const agencyStream = { streamId: 'stream-1', hasAudio: true, connection: { data: 'role=AGENCY' } }

// Stands in for the browser's InputDeviceInfo, which jsdom does not have
class FakeCamera {
  readonly kind = 'videoinput'
  readonly deviceId: string
  readonly facing: string

  constructor(deviceId: string, facing: string) {
    this.deviceId = deviceId
    this.facing = facing
  }

  getCapabilities() {
    return { facingMode: [this.facing] }
  }
}

function stubCameras(...cameras: FakeCamera[]) {
  vi.stubGlobal('InputDeviceInfo', FakeCamera)
  vi.stubGlobal('navigator', { mediaDevices: { enumerateDevices: async () => cameras } })
}

const phoneCameras = [
  new FakeCamera('front-1', 'user'),
  new FakeCamera('rear-wide', 'environment'),
  new FakeCamera('rear-1', 'environment'),
]

// Joins as `role` and plays the SDK saying that publishing worked
async function joinAndPublish(role: VideoToken['role'], events = fakeEvents()) {
  const call = await joinVideoCall({ ...access, role }, document.createElement('div'), events)
  const [, onPublished] = sdk.session.publish.mock.calls[0]
  onPublished()
  // Lets the list of cameras arrive
  await new Promise((resolve) => setTimeout(resolve, 0))
  return { call, events }
}

// Fails if nobody listens to that name: a misspelled event name would be caught here
function fire(listeners: Map<string, Listener>, name: string, event: unknown = {}) {
  const listener = listeners.get(name)
  if (listener === undefined) {
    throw new Error(`Nobody listens to "${name}"`)
  }
  listener(event)
}

function fakeEvents() {
  return {
    onRemoteJoined: vi.fn(),
    onRemoteLeft: vi.fn(),
    onPermissionsDenied: vi.fn(),
    onReconnecting: vi.fn(),
    onReconnected: vi.fn(),
    onDisconnected: vi.fn(),
    onMediaFailed: vi.fn(),
    onRemoteAudioChanged: vi.fn(),
    onCameraSwitchAvailable: vi.fn(),
  } satisfies VideoCallEvents
}

afterEach(() => {
  vi.unstubAllGlobals()
})

beforeEach(() => {
  vi.clearAllMocks()
  sdk.sessionListeners.clear()
  sdk.publisherListeners.clear()
})

describe('joinVideoCall', () => {
  it('joins the session with its token and publishes into our own tile', async () => {
    const ownVideo = document.createElement('div')

    await joinVideoCall(access, ownVideo, fakeEvents())

    expect(sdk.initSession).toHaveBeenCalledWith('app-1', 'session-1')
    expect(sdk.session.connect.promise).toHaveBeenCalledWith('video-token-1')
    expect(sdk.initPublisher).toHaveBeenCalledWith(
      ownVideo,
      expect.objectContaining({ showControls: false }),
      expect.any(Function),
    )
    expect(sdk.session.publish).toHaveBeenCalledWith(sdk.publisher, expect.any(Function))
  })

  it('publishes the agency with the rear camera and without the mirror effect', async () => {
    await joinVideoCall({ ...access, role: 'AGENCY' }, document.createElement('div'), fakeEvents())

    const [, properties] = sdk.initPublisher.mock.calls[0]
    expect(properties).toEqual({ ...roomProperties, facingMode: 'environment', mirror: false })
  })

  it.each(['VISITOR', 'GUEST'] as const)(
    'publishes the %s with the default camera and mirror',
    async (role) => {
      await joinVideoCall({ ...access, role }, document.createElement('div'), fakeEvents())

      const [, properties] = sdk.initPublisher.mock.calls[0]
      expect(properties).toEqual(roomProperties)
    },
  )

  it('keeps the camera options of the agency out of the videos it receives', async () => {
    const call = await joinVideoCall(
      { ...access, role: 'AGENCY' },
      document.createElement('div'),
      fakeEvents(),
    )
    const tile = document.createElement('div')

    fire(sdk.sessionListeners, 'streamCreated', { stream: agencyStream })
    call.showRemote('stream-1', tile)

    expect(sdk.session.subscribe).toHaveBeenCalledWith(
      agencyStream,
      tile,
      expect.not.objectContaining({ mirror: false }),
    )
  })

  it('listens before connecting, so no event is missed', async () => {
    await joinVideoCall(access, document.createElement('div'), fakeEvents())

    const firstListener = sdk.session.on.mock.invocationCallOrder[0]
    const connect = sdk.session.connect.promise.mock.invocationCallOrder[0]
    expect(firstListener).toBeLessThan(connect)
  })

  it('reports who joins, with the role from the connection data, and shows their video', async () => {
    const events = fakeEvents()
    const call = await joinVideoCall(access, document.createElement('div'), events)
    const tile = document.createElement('div')

    fire(sdk.sessionListeners, 'streamCreated', { stream: agencyStream })
    const stopShowing = call.showRemote('stream-1', tile)

    expect(events.onRemoteJoined).toHaveBeenCalledWith({
      id: 'stream-1',
      role: 'AGENCY',
      muted: false,
    })
    expect(sdk.session.subscribe).toHaveBeenCalledWith(
      agencyStream,
      tile,
      expect.objectContaining({ showControls: false }),
    )
    stopShowing()
    expect(sdk.session.unsubscribe).toHaveBeenCalledWith(sdk.subscriber)
  })

  it('reports who leaves, and shows nothing for a video that has gone', async () => {
    const events = fakeEvents()
    const call = await joinVideoCall(access, document.createElement('div'), events)

    fire(sdk.sessionListeners, 'streamCreated', { stream: agencyStream })
    fire(sdk.sessionListeners, 'streamDestroyed', { stream: agencyStream })
    call.showRemote('stream-1', document.createElement('div'))

    expect(events.onRemoteLeft).toHaveBeenCalledWith('stream-1')
    expect(sdk.session.subscribe).not.toHaveBeenCalled()
  })

  it('reports denied permissions, reconnections and the end of the connection', async () => {
    const events = fakeEvents()
    await joinVideoCall(access, document.createElement('div'), events)

    fire(sdk.publisherListeners, 'accessDenied')
    fire(sdk.sessionListeners, 'sessionReconnecting')
    fire(sdk.sessionListeners, 'sessionReconnected')
    fire(sdk.sessionListeners, 'sessionDisconnected')

    expect(events.onPermissionsDenied).toHaveBeenCalledOnce()
    expect(events.onReconnecting).toHaveBeenCalledOnce()
    expect(events.onReconnected).toHaveBeenCalledOnce()
    expect(events.onDisconnected).toHaveBeenCalledOnce()
  })

  it('turns the microphone and camera off, and leaves the session', async () => {
    const call = await joinVideoCall(access, document.createElement('div'), fakeEvents())

    call.setMicrophone(false)
    call.setCamera(false)
    call.leave()

    expect(sdk.publisher.publishAudio).toHaveBeenCalledWith(false)
    expect(sdk.publisher.publishVideo).toHaveBeenCalledWith(false)
    expect(sdk.session.disconnect).toHaveBeenCalled()
  })
})

it('reports when the camera or microphone fails to start or to publish', async () => {
  const events = fakeEvents()
  await joinVideoCall(access, document.createElement('div'), events)

  // The SDK calls the callback with an error, as it does when no camera is found
  const [, , initCallback] = sdk.initPublisher.mock.calls[0]
  initCallback({ name: 'OT_HARDWARE_UNAVAILABLE', message: 'No camera' })

  expect(events.onMediaFailed).toHaveBeenCalledOnce()
})

it('does not report a failure when the camera and microphone start fine', async () => {
  const events = fakeEvents()
  await joinVideoCall(access, document.createElement('div'), events)

  // The SDK calls the callback with null when everything works, not with undefined
  const [, , initCallback] = sdk.initPublisher.mock.calls[0]
  initCallback(null)

  // No error, so no warning on screen
  expect(events.onMediaFailed).not.toHaveBeenCalled()
})

describe('muted microphones', () => {
  it('reports someone who joins already muted', async () => {
    const events = fakeEvents()
    await joinVideoCall(access, document.createElement('div'), events)

    fire(sdk.sessionListeners, 'streamCreated', { stream: { ...agencyStream, hasAudio: false } })

    expect(events.onRemoteJoined).toHaveBeenCalledWith(expect.objectContaining({ muted: true }))
  })

  it('reports when someone mutes or unmutes during the call', async () => {
    const events = fakeEvents()
    await joinVideoCall(access, document.createElement('div'), events)
    const change = { stream: agencyStream, changedProperty: 'hasAudio' }

    fire(sdk.sessionListeners, 'streamPropertyChanged', { ...change, newValue: false })
    fire(sdk.sessionListeners, 'streamPropertyChanged', { ...change, newValue: true })

    expect(events.onRemoteAudioChanged.mock.calls).toEqual([
      ['stream-1', true],
      ['stream-1', false],
    ])
  })

  it('ignores other changes of a video', async () => {
    const events = fakeEvents()
    await joinVideoCall(access, document.createElement('div'), events)

    fire(sdk.sessionListeners, 'streamPropertyChanged', {
      stream: agencyStream,
      changedProperty: 'hasVideo',
      newValue: false,
    })

    expect(events.onRemoteAudioChanged).not.toHaveBeenCalled()
  })
})

describe('camera switch', () => {
  it('is offered to the agency on a phone with front and rear cameras', async () => {
    stubCameras(...phoneCameras)

    const { events } = await joinAndPublish('AGENCY')

    expect(events.onCameraSwitchAvailable).toHaveBeenCalledOnce()
  })

  it('changes to the front camera and back to the rear one it started with', async () => {
    stubCameras(...phoneCameras)
    const { call } = await joinAndPublish('AGENCY')

    await call.setFrontCamera(true)
    await call.setFrontCamera(false)

    expect(sdk.publisher.setVideoSource.mock.calls).toEqual([['front-1'], ['rear-1']])
  })

  it('is not offered with a single camera, such as on a laptop', async () => {
    stubCameras(new FakeCamera('webcam', 'user'))

    const { events } = await joinAndPublish('AGENCY')

    expect(events.onCameraSwitchAvailable).not.toHaveBeenCalled()
  })

  it('is not offered when the browser does not say which way the cameras face', async () => {
    stubCameras(...phoneCameras)
    vi.stubGlobal('InputDeviceInfo', undefined)

    const { events } = await joinAndPublish('AGENCY')

    expect(events.onCameraSwitchAvailable).not.toHaveBeenCalled()
  })

  it.each(['VISITOR', 'GUEST'] as const)('is not offered to the %s', async (role) => {
    stubCameras(...phoneCameras)

    const { events } = await joinAndPublish(role)

    expect(events.onCameraSwitchAvailable).not.toHaveBeenCalled()
  })
})
