import type { AgencyMessage, MessageType } from './types'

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

export function messageLabel(message: AgencyMessage): string {
  return message.listingRequestId !== null ? REQUEST_LABEL[message.type] : VISIT_LABEL[message.type]
}
