import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { TEAM } from '../content'
import TeamGrid from './TeamGrid'

const SWAP_EVERY_MS = 6000

const order = () => screen.getAllByRole('link').map((link) => link.textContent)

// Less than two intervals each time: two swaps in a row can put the cards back where they were
const waitForOneSwap = () => act(() => vi.advanceTimersByTime(SWAP_EVERY_MS))

describe('TeamGrid', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('links each person to LinkedIn and says what they built', () => {
    render(<TeamGrid />)

    const list = screen.getByRole('list')
    for (const person of TEAM) {
      const link = within(list).getByRole('link', { name: `${person.name}, LinkedIn profile` })
      expect(link).toHaveAttribute('href', person.href)
      expect(within(list).getByText(person.built)).toBeInTheDocument()
    }
  })

  it('swaps two people every few seconds', () => {
    vi.useFakeTimers()
    render(<TeamGrid />)
    const start = order()

    waitForOneSwap()

    const swapped = order()
    expect(swapped).not.toEqual(start)
    expect(swapped.filter((name, index) => name !== start[index])).toHaveLength(2)
  })

  it.each([
    [
      'the visitor presses the stop button',
      () => fireEvent.click(screen.getByRole('button', { name: 'Stop moving the team cards' })),
    ],
    ['the pointer is on the team', () => fireEvent.mouseEnter(screen.getByRole('list'))],
    ['the keyboard focus is on the team', () => act(() => screen.getAllByRole('link')[0].focus())],
  ])('stops moving while %s', (_case, stop) => {
    vi.useFakeTimers()
    render(<TeamGrid />)
    const start = order()
    waitForOneSwap()
    // The cards were moving, so the check below can fail
    expect(order()).not.toEqual(start)

    stop()
    const held = order()
    act(() => vi.advanceTimersByTime(SWAP_EVERY_MS * 5))

    expect(order()).toEqual(held)
  })

  it('keeps still while the keyboard focus is on a card, even when the pointer leaves', () => {
    vi.useFakeTimers()
    render(<TeamGrid />)
    const list = screen.getByRole('list')
    fireEvent.mouseEnter(list)
    act(() => screen.getAllByRole('link')[0].focus())
    const held = order()

    fireEvent.mouseLeave(list)
    act(() => vi.advanceTimersByTime(SWAP_EVERY_MS * 5))

    expect(order()).toEqual(held)
  })

  it('moves again when the visitor asks for it', () => {
    vi.useFakeTimers()
    render(<TeamGrid />)
    fireEvent.click(screen.getByRole('button', { name: 'Stop moving the team cards' }))
    const held = order()

    fireEvent.click(screen.getByRole('button', { name: 'Move the team cards again' }))
    waitForOneSwap()

    expect(order()).not.toEqual(held)
  })

  it('never moves the cards, and shows no button, when the visitor prefers reduced motion', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce') }))
    vi.useFakeTimers()
    render(<TeamGrid />)
    const start = order()

    act(() => vi.advanceTimersByTime(SWAP_EVERY_MS * 5))

    expect(order()).toEqual(start)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
