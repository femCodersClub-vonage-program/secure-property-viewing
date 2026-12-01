import { describe, expect, it } from 'vitest'
import { statusMessage } from './callStatus'

describe('statusMessage', () => {
  it('says when the room opens, in Madrid time', () => {
    // 09:50 UTC is 10:50 in Madrid in winter
    const message = statusMessage({ kind: 'not-open', opensAt: new Date('2026-11-23T09:50:00Z') })
    expect(message).toContain('10:50')
  })

  it('explains how to allow the camera and microphone', () => {
    expect(statusMessage({ kind: 'permissions-denied' })).toMatch(/allow them/i)
  })

  it.each(['permissions-denied', 'media-failed'] as const)(
    'asks the visitor and the guests to open their room link again after %s',
    (kind) => {
      for (const role of ['VISITOR', 'GUEST'] as const) {
        const message = statusMessage({ kind }, role)

        expect(message).toContain('close this page and open your room link again')
        expect(message).not.toMatch(/reload/i)
      }
    },
  )

  it.each(['permissions-denied', 'media-failed'] as const)(
    'asks the agency to reload the page after %s',
    (kind) => {
      expect(statusMessage({ kind }, 'AGENCY')).toContain('reload the page')
    },
  )

  it('shows the message of an error as it is', () => {
    expect(statusMessage({ kind: 'error', message: 'Try again.' })).toBe('Try again.')
  })
})
