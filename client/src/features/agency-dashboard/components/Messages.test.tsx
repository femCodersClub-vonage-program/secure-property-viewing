import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, SYSTEM_ERROR_MESSAGE } from '../../../lib/http'
import { getAgencyMessages } from '../api'
import type { AgencyMessage } from '../types'
import Messages from './Messages'

// Real api.ts except the server call, so each test decides what the server answers
vi.mock('../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api')>()),
  getAgencyMessages: vi.fn(),
}))
const getAgencyMessagesMock = vi.mocked(getAgencyMessages)

// specs/agency-dashboard.md, "API": items of GET /api/agency/messages, with ids and times of the server seed
const scheduled: AgencyMessage = {
  id: 900008,
  type: 'REMINDER',
  channel: 'SMS',
  recipientName: 'Marc Vidal',
  visitId: 900010,
  listingRequestId: null,
  scheduledAt: '2027-01-15T10:00:00+01:00',
  updatedAt: '2026-11-16T09:22:00+01:00',
  status: 'SCHEDULED',
}

const failed: AgencyMessage = {
  id: 900013,
  type: 'STATUS_UPDATE',
  channel: 'SMS',
  recipientName: 'Ana Torres',
  visitId: null,
  listingRequestId: 900004,
  scheduledAt: '2026-11-11T09:30:00+01:00',
  updatedAt: '2026-11-11T09:31:00+01:00',
  status: 'FAILED',
}

const delivered: AgencyMessage = {
  id: 900003,
  type: 'CONFIRMATION',
  channel: 'SMS',
  recipientName: 'Laura Gómez',
  visitId: 900002,
  listingRequestId: null,
  scheduledAt: '2026-11-07T16:22:00+01:00',
  updatedAt: '2026-11-07T16:23:00+01:00',
  status: 'DELIVERED',
}

// Shows where a redirect landed and what it remembered
function SignInSpy() {
  const location = useLocation()
  return <p>Sign-in page, from {JSON.stringify(location.state)}</p>
}

function renderMessages() {
  return render(
    <MemoryRouter initialEntries={['/agency/messages']}>
      <Routes>
        <Route path="/agency/messages" element={<Messages />} />
        <Route path="/agency/sign-in" element={<SignInSpy />} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  getAgencyMessagesMock.mockReset()
})

describe('Messages', () => {
  it('says the messages are loading', () => {
    getAgencyMessagesMock.mockReturnValue(new Promise(() => {}))
    renderMessages()

    expect(screen.getByRole('heading', { level: 1, name: 'Messages' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Loading messages…')
    expect(getAgencyMessagesMock).toHaveBeenCalledWith(expect.any(AbortSignal))
  })

  it('lists each message with its recipient, type, related visit or request, time and status', async () => {
    getAgencyMessagesMock.mockResolvedValue([failed, delivered])
    renderMessages()

    expect(
      await screen.findByRole('heading', { level: 2, name: 'All messages' }),
    ).toBeInTheDocument()
    const table = screen.getByRole('table', { name: 'All messages' })

    const visitRow = within(table).getByRole('row', { name: /Laura Gómez/ })
    expect(within(visitRow).getByText('Visit confirmation')).toBeInTheDocument()
    expect(within(visitRow).getByText('Visit 900002')).toBeInTheDocument()
    expect(within(visitRow).getByText('Saturday 7 November, 16:23')).toBeInTheDocument()
    expect(within(visitRow).getByText('Delivered')).toBeInTheDocument()

    const requestRow = within(table).getByRole('row', { name: /Ana Torres/ })
    expect(within(requestRow).getByRole('link', { name: 'Request decision' })).toHaveAttribute(
      'href',
      '/agency/listing-requests/900004',
    )
    expect(within(requestRow).getByText('Listing request 900004')).toBeInTheDocument()
    expect(within(requestRow).getByText('Wednesday 11 November, 09:31')).toBeInTheDocument()
  })

  it('keeps the order of the server, the last updated first', async () => {
    getAgencyMessagesMock.mockResolvedValue([scheduled, failed, delivered])
    renderMessages()

    const table = await screen.findByRole('table', { name: 'All messages' })
    // The first row is the header
    const rows = within(table).getAllByRole('row')
    expect(rows[1]).toHaveTextContent('Marc Vidal')
    expect(rows[2]).toHaveTextContent('Ana Torres')
    expect(rows[3]).toHaveTextContent('Laura Gómez')
  })

  it('marks a failed message with the word Failed, not only with color', async () => {
    getAgencyMessagesMock.mockResolvedValue([failed, delivered])
    renderMessages()

    const table = await screen.findByRole('table', { name: 'All messages' })
    const failedRow = within(table).getByRole('row', { name: /Ana Torres/ })
    expect(within(failedRow).getByText('Failed')).toBeInTheDocument()
    expect(within(table).getAllByText('Failed')).toHaveLength(1)
  })

  it('shows the failed messages first, in their own section, so the agency can call', async () => {
    getAgencyMessagesMock.mockResolvedValue([scheduled, failed, delivered])
    renderMessages()

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Failed messages' }),
    ).toBeInTheDocument()
    const failedTable = screen.getByRole('table', { name: 'Failed messages' })
    // The header and one row: only the failed message
    expect(within(failedTable).getAllByRole('row')).toHaveLength(2)
    expect(within(failedTable).getByRole('row', { name: /Ana Torres/ })).toHaveTextContent(
      'Wednesday 11 November, 09:31',
    )

    // It comes before the full list
    const headings = screen.getAllByRole('heading', { level: 2 })
    expect(headings.map((heading) => heading.textContent)).toEqual([
      'Failed messages',
      'All messages',
    ])
  })

  it('has no failed section when every message reached the person', async () => {
    getAgencyMessagesMock.mockResolvedValue([scheduled, delivered])
    renderMessages()

    expect(await screen.findByRole('table', { name: 'All messages' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Failed messages' })).not.toBeInTheDocument()
  })

  it('says when a scheduled message will be sent', async () => {
    getAgencyMessagesMock.mockResolvedValue([scheduled, delivered])
    renderMessages()

    const table = await screen.findByRole('table', { name: 'All messages' })
    const scheduledRow = within(table).getByRole('row', { name: /Marc Vidal/ })
    expect(scheduledRow).toHaveTextContent('Sends Friday 15 January, 10:00')
    expect(within(scheduledRow).getByText('Scheduled')).toBeInTheDocument()
    // Only a scheduled message says when it will be sent
    const deliveredRow = within(table).getByRole('row', { name: /Laura Gómez/ })
    expect(deliveredRow).not.toHaveTextContent('Sends')
  })

  it('says when there are no messages', async () => {
    getAgencyMessagesMock.mockResolvedValue([])
    renderMessages()

    expect(await screen.findByText('No messages yet')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('shows the error and loads again on request, with the focus on the heading', async () => {
    getAgencyMessagesMock
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce([delivered])
    renderMessages()

    expect(await screen.findByRole('alert')).toHaveTextContent(SYSTEM_ERROR_MESSAGE)

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Messages' })).toHaveFocus()
    expect(await screen.findByRole('table', { name: 'All messages' })).toBeInTheDocument()
    expect(getAgencyMessagesMock).toHaveBeenCalledTimes(2)
  })

  it('sends the agent to sign in again when her session has ended, to come back here', async () => {
    getAgencyMessagesMock.mockRejectedValue(
      new ApiError({
        kind: 'business',
        status: 401,
        code: 'AUTHENTICATION_REQUIRED',
        message: 'Sign in to continue.',
      }),
    )
    renderMessages()

    expect(
      await screen.findByText('Sign-in page, from {"from":"/agency/messages"}'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('cancels the call when the agent leaves the page', () => {
    getAgencyMessagesMock.mockReturnValue(new Promise(() => {}))
    const { unmount } = renderMessages()

    unmount()

    expect(getAgencyMessagesMock.mock.calls[0]?.[0]?.aborted).toBe(true)
  })
})
