import MessageRelatedTo from './components/MessageRelatedTo'
import type { Column } from './components/DataTable'
import { messageLabel } from './messageLabels'
import type { AgencyMessage } from './types'

/** The first three columns of both tables in D5: who the message went to, what it said and what it is about */
export const messageColumns: Column<AgencyMessage>[] = [
  {
    header: 'Recipient',
    // Visitors and owners write their names: only this text breaks long words, so one never pushes
    // the table wider than a 320 px phone (WCAG 1.4.10), and labels and badges stay whole
    cell: (message) => <span className="wrap-anywhere">{message.recipientName}</span>,
  },
  { header: 'Message', cell: messageLabel },
  { header: 'Related to', cell: (message) => <MessageRelatedTo message={message} /> },
]
