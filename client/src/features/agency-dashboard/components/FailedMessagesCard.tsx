import { Card } from '../../../components/ui'
import { messageLabel } from '../messageLabels'
import type { AgencyMessage } from '../types'
import { madridDateTime } from '../visitTime'
import DataTable, { type Column } from './DataTable'
import MessageRelatedTo from './MessageRelatedTo'
import SectionHeading from './SectionHeading'

const columns: Column<AgencyMessage>[] = [
  { header: 'Recipient', cell: (message) => message.recipientName },
  { header: 'Message', cell: messageLabel },
  { header: 'Related to', cell: (message) => <MessageRelatedTo message={message} /> },
  {
    // A failed message never changes again (specs/messages.md), so its last update is when it failed
    header: 'Failed',
    cell: (message) => (
      <time dateTime={message.updatedAt}>{madridDateTime(message.updatedAt)}</time>
    ),
  },
]

/** The messages that never reached the person, at the top of D5, as "Visits to review" in D1. */
function FailedMessagesCard({ messages }: { messages: AgencyMessage[] }) {
  return (
    <Card className="flex flex-col gap-4">
      <SectionHeading>Failed messages</SectionHeading>
      <p>
        These messages did not reach the person. Peephole does not send them again, so call them.
      </p>
      <DataTable
        caption="Failed messages"
        evenColumns
        columns={columns}
        rows={messages}
        getRowKey={(message) => message.id}
      />
    </Card>
  )
}

export default FailedMessagesCard
