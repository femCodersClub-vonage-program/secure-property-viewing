import type { ReactNode } from 'react'

// The h2 of a dashboard section, such as "Next visits" in D1, so its look lives in one place
function SectionHeading({ children }: { children: ReactNode }) {
  return <h2 className="font-dashboard-display text-2xl font-bold text-brand-dark">{children}</h2>
}

export default SectionHeading
