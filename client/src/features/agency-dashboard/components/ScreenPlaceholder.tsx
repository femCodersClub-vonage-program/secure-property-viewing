import DashboardHeading from './DashboardHeading'

// The dashboard screens that are not built yet, with the same heading as the others
function ScreenPlaceholder({ title }: { title: string }) {
  return (
    <div className="flex flex-col gap-7">
      <DashboardHeading>{title}</DashboardHeading>
      <p className="text-text-muted">This screen is coming soon.</p>
    </div>
  )
}

export default ScreenPlaceholder
