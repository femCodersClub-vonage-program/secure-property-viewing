import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { routes } from '../routes'
import {
  approveListingRequest,
  getListingRequest,
  getListingRequests,
} from '../features/agency-dashboard/api'
import type { ListingRequestDetails } from '../features/agency-dashboard/types'

// Real api.ts except the three server calls, so the test decides what the server answers
vi.mock('../features/agency-dashboard/api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../features/agency-dashboard/api')>()),
  getListingRequests: vi.fn(),
  getListingRequest: vi.fn(),
  approveListingRequest: vi.fn(),
}))

// One pending request, as in the server seed
const request: ListingRequestDetails = {
  id: 900001,
  status: 'PENDING',
  ownerName: 'Ana Torres',
  ownerPhone: '+447700900201',
  title: 'Bright flat near Plaça del Sol',
  description: 'A three-bedroom flat with a balcony over a quiet street.',
  propertyType: 'APARTMENT',
  operation: 'RENT',
  area: 'Gràcia',
  address: 'Fictional owner address 01, Barcelona',
  priceEuros: 1200,
  bedrooms: 3,
  sizeM2: 85,
  floor: 2,
  createdAt: '2026-11-14T17:02:00+01:00',
  reviewedAt: null,
  rejectionReason: null,
}

afterEach(() => {
  vi.unstubAllGlobals()
})

const agent = { name: 'Marta', role: 'AGENT' }

// The agency pages check the session first, so only the session is answered here.
// The listing request calls are mocked above, and any other call never answers
const signedInFetch = () =>
  vi.fn<typeof fetch>((input) =>
    String(input) === '/api/agency/session'
      ? Promise.resolve(
          new Response(JSON.stringify(agent), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
        )
      : new Promise(() => {}),
  )

describe('listing request screens in the app', () => {
  // Through the real routes, so the test fails if D2 or D3 stop being plugged into the app
  it('opens a request from the list, approves it and finds it in the Approved tab', async () => {
    vi.stubGlobal('fetch', signedInFetch())
        // A tiny fake server: approving changes the status that the next calls return
    let status: ListingRequestDetails['status'] = 'PENDING'
    vi.mocked(getListingRequests).mockImplementation(async (tab) =>
      // The list of each tab only has the request when it has that status
      tab === status
        ? [
            {
              id: request.id,
              ownerName: request.ownerName,
              title: request.title,
              operation: request.operation,
              priceEuros: request.priceEuros,
              createdAt: request.createdAt,
              status,
            },
          ]
        : [],
    )
    vi.mocked(getListingRequest).mockImplementation(async () => ({
      ...request,
      status,
      reviewedAt: status === 'PENDING' ? null : '2026-11-30T15:00:00+01:00',
    }))
    vi.mocked(approveListingRequest).mockImplementation(async () => {
      status = 'APPROVED'
      return { propertyId: 1 }
    })
    const router = createMemoryRouter(routes, { initialEntries: ['/agency/listing-requests'] })
    render(<RouterProvider router={router} />)

    const pendingTable = await screen.findByRole('table', { name: 'Pending requests' })
    fireEvent.click(
      within(pendingTable).getByRole('link', { name: 'Bright flat near Plaça del Sol' }),
    )

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Bright flat near Plaça del Sol' }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Approve and publish' }))
    expect(await screen.findByText('Request approved and published.')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: 'Back to listing requests' }))

    const approvedTable = await screen.findByRole('table', { name: 'Approved requests' })
    expect(
      within(approvedTable).getByRole('link', { name: 'Bright flat near Plaça del Sol' }),
    ).toBeInTheDocument()
  })
})
