import { describe, expect, it } from 'vitest'
import { messageLabel } from './messageLabels'
import type { AgencyMessage } from './types'

const visitMessage: AgencyMessage = {
  id: 1,
  type: 'CONFIRMATION',
  channel: 'SMS',
  recipientName: 'Laura Gómez',
  visitId: 31,
  listingRequestId: null,
  scheduledAt: '2026-11-10T10:00:00+01:00',
  updatedAt: '2026-11-10T10:00:05+01:00',
  status: 'DELIVERED',
}

const requestMessage: AgencyMessage = { ...visitMessage, visitId: null, listingRequestId: 18 }

describe('messageLabel', () => {
  // The four labels of the five messages in specs/messages.md: approved and rejected share one
  it.each([
    [visitMessage, 'CONFIRMATION', 'Visit confirmation'],
    [visitMessage, 'REMINDER', 'Visit reminder'],
    [requestMessage, 'CONFIRMATION', 'Request received'],
    [requestMessage, 'STATUS_UPDATE', 'Request decision'],
  ] as const)('names a %s message of type %s', (message, type, label) => {
    expect(messageLabel({ ...message, type })).toBe(label)
  })
})
