import { Link } from '../../../components/ui'
import type { AgencyMessage, MessageType } from '../types'

// What each message says to the person, from specs/messages.md. The type alone does not tell a visit
// confirmation from "request received", so the label also depends on what the message belongs to.
// The contract never sends a reminder about a request, but every pair has a label so none is left blank
const VISIT_LABEL: Record<MessageType, string> = {
  CONFIRMATION: 'Visit confirmation',
  REMINDER: 'Visit reminder',
  STATUS_UPDATE: 'Visit update',
}

const REQUEST_LABEL: Record<MessageType, string> = {
  CONFIRMATION: 'Request received',
  REMINDER: 'Request reminder',
  STATUS_UPDATE: 'Request decision',
}

/** The message and, under it, the visit or listing request it belongs to */
function MessageSummary({ message }: { message: AgencyMessage }) {
  if (message.listingRequestId !== null) {
    return (
      <span className="flex flex-col items-end gap-0.5 md:items-start">
        {/* The main text is the real link to the request in D3 (docs/design-system.md → Tables) */}
        <Link to={`/agency/listing-requests/${message.listingRequestId}`}>
          {REQUEST_LABEL[message.type]}
        </Link>
        <span className="text-sm text-text-muted">{`Listing request ${message.listingRequestId}`}</span>
      </span>
    )
  }
  // Visits have no details screen in the dashboard, so they are text
  return (
    <span className="flex flex-col items-end gap-0.5 md:items-start">
      <span>{VISIT_LABEL[message.type]}</span>
      <span className="text-sm text-text-muted">{`Visit ${message.visitId}`}</span>
    </span>
  )
}

export default MessageSummary
