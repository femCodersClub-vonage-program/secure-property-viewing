import DashboardHeading from './DashboardHeading'

// The screens of the dashboard that are not built yet. The heading is the one of every
// dashboard screen, so their font and size match D1 to D5
function ScreenPlaceholder({ title }: { title: string }) {
  return (
    <div className="flex flex-col gap-7">
      <DashboardHeading>{title}</DashboardHeading>
      <p className="text-text-muted">This screen is coming soon.</p>
    </div>
  )
}

export default ScreenPlaceholder
