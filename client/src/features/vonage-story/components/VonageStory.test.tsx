import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import VonageStory from './VonageStory'

const REPOSITORY = 'https://github.com/femCodersClub-vonage-program/secure-property-viewing'

function renderStory() {
  render(
    <MemoryRouter>
      <VonageStory />
    </MemoryRouter>,
  )
}

const region = (name: string) => within(screen.getByRole('region', { name }))

describe('VonageStory', () => {
  it('tells the two kinds of SMS apart', () => {
    renderStory()

    expect(
      region('Silent Authentication: a check through the mobile network').getByText(
        'A channel of Verify',
      ),
    ).toBeInTheDocument()
    expect(
      region('Messages: keep the next step clear').getByText(
        /These notifications use Messages, separately from the verification codes sent by Verify\./,
      ),
    ).toBeInTheDocument()
  })

  it('warns that +990 numbers are a test path without SMS fallback', () => {
    renderStory()

    expect(
      region('Silent Authentication: a check through the mobile network').getByText(
        'The Virtual Operator is a test environment: +990 numbers exercise the silent flow without a live mobile operator and have no SMS fallback. A recorded test with +990 is not a live network verification.',
      ),
    ).toBeInTheDocument()
  })

  it('never presents the owner video call as available', () => {
    renderStory()

    expect(
      region('For property owners, too').getByText(/The owner–agency video call is future work\./),
    ).toBeInTheDocument()
  })

  it('describes the visitor journey and the owner flow as separate readable lists', () => {
    renderStory()

    const journey = within(screen.getByRole('list', { name: 'The visitor journey' }))
    expect(journey.getAllByRole('listitem').map((step) => step.textContent)).toEqual([
      expect.stringContaining('Verify the phone'),
      expect.stringContaining('Book the visit'),
      expect.stringContaining('Receive the confirmation SMS'),
      expect.stringContaining('Join the live video visit'),
      expect.stringContaining('Answer the safety call'),
      expect.stringContaining('Alert the agency if money was requested'),
    ])
    expect(
      screen.getByRole('list', { name: 'The owner request flow on the server' }),
    ).toBeInTheDocument()
  })

  it('links to the repository, the specs, the Vonage documentation and FemCoders Club', () => {
    renderStory()

    const links: [string, string][] = [
      ['Vonage integration guide', `${REPOSITORY}/blob/dev/docs/vonage.md`],
      ['Architecture and Mermaid diagrams', `${REPOSITORY}/tree/dev/docs/architecture`],
      ['Build status and user journeys', `${REPOSITORY}/blob/dev/docs/user-journeys.md`],
      ['Read the Verify spec', `${REPOSITORY}/blob/dev/specs/phone-verification.md`],
      [
        'Read the Silent Authentication spec',
        `${REPOSITORY}/blob/dev/specs/silent-authentication.md`,
      ],
      ['Read the Video spec', `${REPOSITORY}/blob/dev/specs/video-visit.md`],
      ['Read the Messages spec', `${REPOSITORY}/blob/dev/specs/messages.md`],
      ['Read the Voice spec', `${REPOSITORY}/blob/dev/specs/post-visit-call.md`],
      ['Official Verify documentation', 'https://developer.vonage.com/en/verify/getting-started'],
      ['FemCoders Club', 'https://www.femcodersclub.com/'],
      ['More FemCoders Club projects on GitHub', 'https://github.com/femcodersclub'],
    ]
    for (const [name, href] of links) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
    }
  })

  it('shows the team right before the links to the code', () => {
    renderStory()

    const headings = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent)
    expect(headings.slice(-2)).toEqual(['The team', 'Explore the code'])
  })
})
