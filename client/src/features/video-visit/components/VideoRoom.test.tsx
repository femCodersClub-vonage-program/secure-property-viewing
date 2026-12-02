import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, SYSTEM_ERROR_MESSAGE } from '../../../lib/http'
import type { VideoToken } from '../types'
import { joinVideoCall, type VideoCall, type VideoCallEvents } from '../videoClient'
import VideoRoom from './VideoRoom'

// Only our adapter is replaced: the Vonage SDK never loads in these tests
vi.mock('../videoClient', () => ({ joinVideoCall: vi.fn() }))

const HOUR = 60 * 60_000

// Shaped as in specs/video-visit.md, "API"
const access: VideoToken = {
  applicationId: 'app-1',
  sessionId: 'session-1',
  token: 'video-token-1',
  role: 'VISITOR',
  closesAt: new Date(Date.now() + HOUR),
}

// A fake call: each action is a spy, so the tests can check what the screen asked for
const call = {
  showRemote: vi.fn(() => () => {}),
  setMicrophone: vi.fn(),
  setCamera: vi.fn(),
  setFrontCamera: vi.fn(async (_on: boolean) => {}),
  leave: vi.fn(),
} satisfies VideoCall

// The callbacks the hook gave the adapter, so a test can play what Vonage would report
let events: VideoCallEvents | undefined

function callEvents(): VideoCallEvents {
  if (events === undefined) {
    throw new Error('The call has not started')
  }
  return events
}

function renderRoom(loadAccess: () => Promise<VideoToken> = () => Promise.resolve(access)) {
  render(<VideoRoom loadAccess={loadAccess} />)
}

// The call has started once the screen says it's waiting for the others
const joined = () => screen.findByText(/waiting for the others/i)

beforeEach(() => {
  vi.mocked(joinVideoCall).mockImplementation(async (_access, _element, callbackEvents) => {
    events = callbackEvents
    return call
  })
})

afterEach(() => {
  vi.clearAllMocks()
  vi.useRealTimers()
  events = undefined
})

describe('VideoRoom', () => {
  it('joins with the access it loads and waits for the others', async () => {
    renderRoom()

    expect(screen.getByRole('status')).toHaveTextContent('Joining the visit…')
    await joined()
    expect(joinVideoCall).toHaveBeenCalledWith(access, expect.any(HTMLElement), expect.anything())
  })

  it('labels each video with the role of the person in it', async () => {
    renderRoom()
    await joined()

    act(() => {
      callEvents().onRemoteJoined({ id: 'stream-1', role: 'AGENCY', muted: false })
      callEvents().onRemoteJoined({ id: 'stream-2', role: 'GUEST', muted: false })
    })

    expect(screen.getByRole('figure', { name: 'You (Visitor)' })).toBeInTheDocument()
    expect(screen.getByRole('figure', { name: 'Agency' })).toBeInTheDocument()
    expect(screen.getByRole('figure', { name: 'Guest' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('You are in the visit.')
    expect(call.showRemote).toHaveBeenCalledWith('stream-1', expect.any(HTMLElement))
  })

  it('removes the video of someone who leaves', async () => {
    renderRoom()
    await joined()

    act(() => callEvents().onRemoteJoined({ id: 'stream-1', role: 'GUEST', muted: false }))
    act(() => callEvents().onRemoteLeft('stream-1'))

    expect(screen.queryByRole('figure', { name: 'Guest' })).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(/waiting for the others/i)
  })

  it('mutes the microphone and says so with aria-pressed', async () => {
    renderRoom()
    await joined()
    const mute = screen.getByRole('button', { name: 'Mute' })

    expect(mute).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(mute)

    expect(mute).toHaveAttribute('aria-pressed', 'true')
    expect(call.setMicrophone).toHaveBeenCalledWith(false)
  })

  it('turns the camera off and says so with aria-pressed', async () => {
    renderRoom()
    await joined()
    const camera = screen.getByRole('button', { name: 'Camera off' })

    fireEvent.click(camera)

    expect(camera).toHaveAttribute('aria-pressed', 'true')
    expect(call.setCamera).toHaveBeenCalledWith(false)
  })

  it('leaves the call when hanging up, and hides the controls', async () => {
    renderRoom()
    await joined()

    fireEvent.click(screen.getByRole('button', { name: 'Hang up' }))

    expect(call.leave).toHaveBeenCalled()
    expect(screen.getByRole('status')).toHaveTextContent('You left the visit.')
    expect(screen.queryByRole('button', { name: 'Mute' })).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveFocus()
  })

  it('shows what comes after the call only once the visitor hangs up', async () => {
    // A plain paragraph is enough: the room only decides when to show it, not what it is
    render(
      <VideoRoom loadAccess={() => Promise.resolve(access)} afterCall={<p>After the call</p>} />,
    )
    await joined()

    // Still in the call: nothing yet
    expect(screen.queryByText('After the call')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Hang up' }))

    expect(screen.getByText('After the call')).toBeInTheDocument()
  })

  it('explains how to allow the camera and microphone when they are denied', async () => {
    renderRoom()
    await joined()

    act(() => callEvents().onPermissionsDenied())

    expect(screen.getByRole('status')).toHaveTextContent(/allow them/i)
  })

  it('says when it is reconnecting, and when the connection is back', async () => {
    renderRoom()
    await joined()

    act(() => callEvents().onReconnecting())
    expect(screen.getByRole('status')).toHaveTextContent('Reconnecting…')

    act(() => callEvents().onReconnected())
    expect(screen.getByRole('status')).toHaveTextContent(/waiting for the others/i)
  })

  it.each([
    ['VISITOR', 'Close this page and open your room link again to join.'],
    ['GUEST', 'Close this page and open your room link again to join.'],
    ['AGENCY', 'Reload the page to join again.'],
  ] as const)('tells the %s how to come back when the connection is lost', async (role, step) => {
    renderRoom(() => Promise.resolve({ ...access, role }))
    await joined()

    act(() => callEvents().onDisconnected())

    expect(screen.getByRole('status')).toHaveTextContent(`The connection was lost. ${step}`)
  })

  it.each([
    ['VISITOR', /open your room link again/i],
    ['AGENCY', /reload the page/i],
  ] as const)('tells the %s how to retry a camera that did not start', async (role, step) => {
    renderRoom(() => Promise.resolve({ ...access, role }))
    await joined()

    act(() => callEvents().onMediaFailed())

    expect(screen.getByRole('status')).toHaveTextContent(step)
  })

  it('leaves the call at closesAt, not before, and says the time is over', async () => {
    // Fake clock: it still ticks, so findBy works, and the test can jump ahead
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const FIVE_MINUTES = 5 * 60_000
    renderRoom(() => Promise.resolve({ ...access, closesAt: new Date(Date.now() + FIVE_MINUTES) }))
    await joined()

    expect(call.leave).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(FIVE_MINUTES)
    })

    expect(screen.getByRole('status')).toHaveTextContent(/visit time is over/i)
    expect(call.leave).toHaveBeenCalled()
  })

  it('says when the room opens if it is not open yet, without joining', async () => {
    const notOpen = new ApiError({
      kind: 'business',
      message: 'The room opens 10 minutes before the visit. Come back then.',
      status: 409,
      code: 'VIDEO_VISIT_NOT_OPEN',
      problem: { opensAt: '2026-11-23T09:50:00Z' }, // 10:50 in Madrid
    })
    renderRoom(() => Promise.reject(notOpen))

    expect(await screen.findByText(/the room opens on .*10:50/i)).toBeInTheDocument()
    expect(joinVideoCall).not.toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: 'Hang up' })).not.toBeInTheDocument()
  })

  it('shows the message of the server when the room has closed', async () => {
    // The server sends no opensAt once the room has closed
    const closed = new ApiError({
      kind: 'business',
      message: 'This visit has ended or was canceled, so its room is closed.',
      status: 409,
      code: 'VIDEO_VISIT_NOT_OPEN',
      problem: {},
    })
    renderRoom(() => Promise.reject(closed))

    expect(
      await screen.findByText('This visit has ended or was canceled, so its room is closed.'),
    ).toBeInTheDocument()
    expect(joinVideoCall).not.toHaveBeenCalled()
  })
})

it('keeps saying you left after hanging up, when the call then reports the disconnection', async () => {
  renderRoom()
  await joined()

  fireEvent.click(screen.getByRole('button', { name: 'Hang up' }))
  act(() => callEvents().onDisconnected())

  expect(screen.getByRole('status')).toHaveTextContent('You left the visit.')
})

it('labels a video without a known role as Participant', async () => {
  renderRoom()
  await joined()

  act(() => callEvents().onRemoteJoined({ id: 'stream-1', role: undefined, muted: false }))

  expect(screen.getByRole('figure', { name: 'Participant' })).toBeInTheDocument()
})

it('shows the generic message when joining fails for a reason people cannot fix', async () => {
  renderRoom(() => Promise.reject(new Error('Network down')))

  expect(await screen.findByText(SYSTEM_ERROR_MESSAGE)).toBeInTheDocument()
})

it('says the camera or microphone could not start, and keeps the call', async () => {
  renderRoom()
  await joined()

  act(() => callEvents().onMediaFailed())

  expect(screen.getByRole('status')).toHaveTextContent(/couldn't start/i)
  expect(screen.getByRole('button', { name: 'Hang up' })).toBeInTheDocument()
})

it('keeps the permissions message when the same denial also fails to publish', async () => {
  renderRoom()
  await joined()

  act(() => {
    callEvents().onPermissionsDenied()
    callEvents().onMediaFailed()
  })

  expect(screen.getByRole('status')).toHaveTextContent(/allow them/i)
})

it('shows who is muted, and removes the mark when they unmute', async () => {
  renderRoom()
  await joined()
  act(() => callEvents().onRemoteJoined({ id: 'stream-1', role: 'GUEST', muted: false }))
  const guest = screen.getByRole('figure', { name: 'Guest' })
  expect(within(guest).queryByText('Muted')).not.toBeInTheDocument()

  act(() => callEvents().onRemoteAudioChanged('stream-1', true))
  expect(within(guest).getByText('Muted')).toBeInTheDocument()

  act(() => callEvents().onRemoteAudioChanged('stream-1', false))
  expect(within(guest).queryByText('Muted')).not.toBeInTheDocument()
})

it('shows someone who joins already muted', async () => {
  renderRoom()
  await joined()

  act(() => callEvents().onRemoteJoined({ id: 'stream-1', role: 'AGENCY', muted: true }))

  const agency = screen.getByRole('figure', { name: 'Agency' })
  expect(within(agency).getByText('Muted')).toBeInTheDocument()
})

it('marks our own video while our microphone is muted', async () => {
  renderRoom()
  await joined()
  const own = screen.getByRole('figure', { name: 'You (Visitor)' })

  fireEvent.click(screen.getByRole('button', { name: 'Mute' }))

  expect(within(own).getByText('Muted')).toBeInTheDocument()
})

it('has no camera switch until the call says there are two cameras', async () => {
  renderRoom()
  await joined()

  expect(screen.queryByRole('button', { name: 'Front camera' })).not.toBeInTheDocument()
})

it('switches to the front camera and back, and says so with aria-pressed', async () => {
  renderRoom(() => Promise.resolve({ ...access, role: 'AGENCY' }))
  await joined()
  act(() => callEvents().onCameraSwitchAvailable())
  const front = screen.getByRole('button', { name: 'Front camera' })
  expect(front).toHaveAttribute('aria-pressed', 'false')

  await act(async () => fireEvent.click(front))
  expect(call.setFrontCamera).toHaveBeenLastCalledWith(true)
  expect(front).toHaveAttribute('aria-pressed', 'true')

  await act(async () => fireEvent.click(front))
  expect(call.setFrontCamera).toHaveBeenLastCalledWith(false)
  expect(front).toHaveAttribute('aria-pressed', 'false')
})

it('says the camera could not start when switching fails, and keeps the button as it was', async () => {
  call.setFrontCamera.mockRejectedValueOnce(new Error('OT_SET_VIDEO_SOURCE_FAILURE'))
  renderRoom(() => Promise.resolve({ ...access, role: 'AGENCY' }))
  await joined()
  act(() => callEvents().onCameraSwitchAvailable())
  const front = screen.getByRole('button', { name: 'Front camera' })

  await act(async () => fireEvent.click(front))

  expect(screen.getByRole('status')).toHaveTextContent(/couldn't start/i)
  expect(front).toHaveAttribute('aria-pressed', 'false')
})

it('mirrors our own video only while the front camera is on', async () => {
  renderRoom(() => Promise.resolve({ ...access, role: 'AGENCY' }))
  await joined()
  act(() => {
    callEvents().onRemoteJoined({ id: 'stream-1', role: 'VISITOR', muted: false })
    callEvents().onCameraSwitchAvailable()
  })
  const front = screen.getByRole('button', { name: 'Front camera' })
  // The mirror is purely visual, so the class is the only thing there is to check
  const video = (name: string) => screen.getByRole('figure', { name }).firstElementChild
  expect(video('You (Agency)')).not.toHaveClass('-scale-x-100')

  await act(async () => fireEvent.click(front))
  expect(video('You (Agency)')).toHaveClass('-scale-x-100')
  expect(video('Visitor')).not.toHaveClass('-scale-x-100')

  await act(async () => fireEvent.click(front))
  expect(video('You (Agency)')).not.toHaveClass('-scale-x-100')
})

// Which video is large is purely visual, so its class is the only thing there is to check
const isFeatured = (name: string) =>
  screen.getByRole('figure', { name }).classList.contains('order-first')

it('shows the agency large and first once it joins, and keeps our own video where it is', async () => {
  renderRoom()
  await joined()
  const [, ownVideo] = vi.mocked(joinVideoCall).mock.calls[0]

  act(() => {
    callEvents().onRemoteJoined({ id: 'stream-1', role: 'GUEST', muted: false })
    callEvents().onRemoteJoined({ id: 'stream-2', role: 'AGENCY', muted: false })
  })

  expect(isFeatured('Agency')).toBe(true)
  expect(isFeatured('You (Visitor)')).toBe(false)
  expect(isFeatured('Guest')).toBe(false)
  // Vonage published into this element: a new one would leave our video behind
  expect(screen.getByRole('figure', { name: 'You (Visitor)' }).firstElementChild).toBe(ownVideo)
})

it('shows our own video large when we are the agency, once someone else joins', async () => {
  renderRoom(() => Promise.resolve({ ...access, role: 'AGENCY' }))
  await joined()
  const [, ownVideo] = vi.mocked(joinVideoCall).mock.calls[0]
  expect(isFeatured('You (Agency)')).toBe(false)

  act(() => callEvents().onRemoteJoined({ id: 'stream-1', role: 'VISITOR', muted: false }))

  expect(isFeatured('You (Agency)')).toBe(true)
  expect(isFeatured('Visitor')).toBe(false)
  expect(screen.getByRole('figure', { name: 'You (Agency)' }).firstElementChild).toBe(ownVideo)
})

it('keeps every video the same size while the agency is not in the call', async () => {
  renderRoom()
  await joined()

  act(() => callEvents().onRemoteJoined({ id: 'stream-1', role: 'AGENCY', muted: false }))
  act(() => callEvents().onRemoteJoined({ id: 'stream-2', role: 'GUEST', muted: false }))
  act(() => callEvents().onRemoteLeft('stream-1'))

  expect(isFeatured('You (Visitor)')).toBe(false)
  expect(isFeatured('Guest')).toBe(false)
})
