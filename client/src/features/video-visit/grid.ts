/**
 * The Tailwind classes of the video grid for the number of people in the call.
 * Whole class names only: Tailwind can't find classes built from pieces.
 */
export function gridClasses(peopleCount: number, agencyFeatured: boolean): string {
  // The agency's video first and large, the others as thumbnails: three per row on a phone,
  // two columns beside it from `sm` up
  if (agencyFeatured) {
    return 'grid-cols-3 gap-2 sm:gap-4 lg:max-w-4xl lg:mx-auto'
  }
  // Alone: one large video, centered, with a max width so it doesn't grow huge on desktop
  if (peopleCount <= 1) {
    return 'grid-cols-1 gap-4 max-w-3xl mx-auto'
  }
  // Two people: stacked on a phone, side by side from a tablet up
  if (peopleCount === 2) {
    return 'grid-cols-1 gap-4 sm:grid-cols-2'
  }
  // Three or more: up to three columns on a wide screen, as the spec asks
  return 'grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'
}
