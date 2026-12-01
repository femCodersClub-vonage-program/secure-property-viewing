import { Check, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge, type BadgeVariant } from '../../../components/ui'
import type { MessageStatus } from '../types'

type StatusDisplay = { label: string; variant: BadgeVariant; icon: ReactNode }

// Labels from specs/messages.md → Client, colors and icons from docs/design-system.md → Status badges
const statusDisplay: Record<MessageStatus, StatusDisplay> = {
  SCHEDULED: { label: 'Scheduled', variant: 'pending', icon: null },
  // Vonage accepted it, but some operators never confirm delivery, so it is "Sent" and not "Delivered"
  SUBMITTED: { label: 'Sent', variant: 'pending', icon: null },
  DELIVERED: {
    label: 'Delivered',
    variant: 'approved',
    icon: <Check aria-hidden="true" className="size-3" />,
  },
  // The only status in the error color. The word and the icon make it stand out without relying on color
  FAILED: {
    label: 'Failed',
    variant: 'rejected',
    icon: <TriangleAlert aria-hidden="true" className="size-3" />,
  },
}

function MessageStatusBadge({ status }: { status: MessageStatus }) {
  const { label, variant, icon } = statusDisplay[status]
  return (
    <Badge variant={variant} className="inline-flex items-center gap-1">
      {icon}
      {label}
    </Badge>
  )
}

export default MessageStatusBadge
