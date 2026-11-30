import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getListingRequest } from '../features/agency-dashboard/api'
import type { ListingRequestDetails } from '../features/agency-dashboard/types'
import AgencyListingRequestPage from './AgencyListingRequestPage'

// Real api.ts except the call that reads one request
vi.mock('../features/agency-dashboard/api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../features/agency-dashboard/api')>()),
  getListingRequest: vi.fn(),
}))
const getMock = vi.mocked(getListingRequest)

beforeEach(() => {
  // Each test starts with a clean mock, so "never asked" really means this test
  getMock.mockReset()
})

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/agency/listing-requests/:id" element={<AgencyListingRequestPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('AgencyListingRequestPage', () => {
  // The server answers 400 to an id it cannot read as a number, so the page never asks for these
  it.each(['abc', '1.5', '0', '-3', '99999999999999999999'])(
    'says the request %s does not exist, without asking for it',
    (id) => {
      renderAt(`/agency/listing-requests/${id}`)

      expect(screen.getByRole('heading', { level: 1, name: 'Request details' })).toBeInTheDocument()
      expect(screen.getByText('The listing request does not exist.')).toBeInTheDocument()
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
      expect(getMock).not.toHaveBeenCalled()
    },
  )

  it('shows the request of the id in the address', async () => {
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
    getMock.mockResolvedValueOnce(request)

    renderAt('/agency/listing-requests/900001')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Bright flat near Plaça del Sol' }),
    ).toBeInTheDocument()
    // The page asks for the id in the address, as a number
    expect(getMock).toHaveBeenCalledWith(900001, expect.any(AbortSignal))
  })
})
