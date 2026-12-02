type StoryFlowProps = {
  label: string
  steps: string[]
}

function StoryFlow({ label, steps }: StoryFlowProps) {
  return (
    <ol aria-label={label} className="grid gap-4 sm:grid-cols-2">
      {steps.map((step, index) => (
        <li key={step} className="flex items-start gap-3 font-body text-base text-text-default">
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-brand-primary font-semibold text-text-light"
          >
            {index + 1}
          </span>
          <span className="pt-1">{step}</span>
        </li>
      ))}
    </ol>
  )
}

export default StoryFlow
