import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import MessageStatusBadge from './MessageStatusBadge'

describe('MessageStatusBadge', () => {
  it.each([
    ['SCHEDULED', 'Scheduled'],
    ['SUBMITTED', 'Sent'],
    ['DELIVERED', 'Delivered'],
    ['FAILED', 'Failed'],
  ] as const)('shows %s as text', (status, label) => {
    render(<MessageStatusBadge status={status} />)
    expect(screen.getByText(label)).toBeInTheDocument()
  })
})
