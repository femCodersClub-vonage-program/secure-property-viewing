import { describe, expect, it } from 'vitest'
import { gridClasses } from './grid'

describe('gridClasses', () => {
  it('shows a single video centered, with a max width', () => {
    // Alone in the room: one column, with a max width so it doesn't grow huge on desktop
    expect(gridClasses(1, false)).toBe('grid-cols-1 gap-4 max-w-3xl mx-auto')
  })

  it('puts two videos side by side on a wide screen', () => {
    expect(gridClasses(2, false)).toBe('grid-cols-1 gap-4 sm:grid-cols-2')
  })

  it('uses up to three columns for three people or more', () => {
    expect(gridClasses(3, false)).toBe('grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3')
    expect(gridClasses(5, false)).toBe('grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3')
  })

  it('uses three columns for the agency and the thumbnails, whatever the number of people', () => {
    expect(gridClasses(2, true)).toBe('grid-cols-3 gap-2 sm:gap-4 lg:max-w-4xl lg:mx-auto')
    expect(gridClasses(6, true)).toBe('grid-cols-3 gap-2 sm:gap-4 lg:max-w-4xl lg:mx-auto')
  })
})
