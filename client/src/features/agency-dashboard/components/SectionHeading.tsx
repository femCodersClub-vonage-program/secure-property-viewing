import type { ReactNode } from 'react'

// The h2 of a dashboard section, with the look of "Next visits" in D1.
// D1, D3 and D4 still repeat these classes: moving them here is left for a follow-up
function SectionHeading({ children }: { children: ReactNode }) {
  return <h2 className="font-dashboard-display text-2xl font-bold text-brand-dark">{children}</h2>
}

export default SectionHeading
