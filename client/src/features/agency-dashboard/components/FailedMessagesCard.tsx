import { Card } from '../../../components/ui'
import { messageColumns } from '../messageColumns'
import type { AgencyMessage } from '../types'
import { madridDateTime } from '../visitTime'
import DataTable, { type Column } from './DataTable'
import SectionHeading from './SectionHeading'

const columns: Column<AgencyMessage>[] = [
  ...messageColumns,
  {
    // A failed message never changes again (specs/messages.md), so its last update is when it failed.
    // Right-aligned like the other values while the rows are stacked, and to the start from xl
    header: 'Failed',
    cell: (message) => (
      <time dateTime={message.updatedAt} className="text-right tabular-nums xl:text-left">
        {madridDateTime(message.updatedAt)}
      </time>
    ),
  },
]

/** The messages that never reached the person, at the top of D5, as "Visits to review" in D1. */
function FailedMessagesCard({ messages }: { messages: AgencyMessage[] }) {
  return (
    <Card className="flex flex-col gap-4">
      <SectionHeading>Failed messages</SectionHeading>
      <p>
        These messages did not reach the person, and Peephole does not send them again. The
        owner&apos;s phone is in the details of each listing request.
      </p>
      <DataTable
        caption="Failed messages"
        wide
        columns={columns}
        rows={messages}
        getRowKey={(message) => message.id}
      />
    </Card>
  )
}

export default FailedMessagesCard
