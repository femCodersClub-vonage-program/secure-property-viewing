import { useEffect, useRef, useState } from 'react'
import { Alert, Button, Card, Link } from '../../../components/ui'
import { errorMessage, getAgencyMessages, isSignedOut } from '../api'
import type { AgencyMessage, MessageType } from '../types'
import { madridDateTime } from '../visitTime'
import DashboardHeading from './DashboardHeading'
import DataTable, { type Column } from './DataTable'
import MessageStatusBadge from './MessageStatusBadge'
import SignInRedirect from './SignInRedirect'

type Load =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; messages: AgencyMessage[] }
  | { status: 'signed-out' }

// specs/messages.md: CONFIRMATION is the visit confirmation or "request received",
// and STATUS_UPDATE tells the owner whether the request was approved or rejected
const TYPE_LABEL: Record<MessageType, string> = {
  CONFIRMATION: 'Confirmation',
  REMINDER: 'Reminder',
  STATUS_UPDATE: 'Status update',
}

// A request links to its details in D3. Visits have no details screen in the dashboard, so they are text
function RelatedTo({ message }: { message: AgencyMessage }) {
  if (message.listingRequestId !== null) {
    return (
      <Link to={`/agency/listing-requests/${message.listingRequestId}`}>
        {`Listing request ${message.listingRequestId}`}
      </Link>
    )
  }
  return <span>{`Visit ${message.visitId}`}</span>
}

const columns: Column<AgencyMessage>[] = [
  { header: 'Recipient', cell: (message) => message.recipientName },
  { header: 'Type', cell: (message) => TYPE_LABEL[message.type] },
  { header: 'Related to', cell: (message) => <RelatedTo message={message} /> },
  {
    // The list is ordered by this time, so it is the one the column shows
    header: 'Updated',
    align: 'end',
    cell: (message) => (
      <span className="flex flex-col items-end gap-0.5">
        <time dateTime={message.updatedAt}>{madridDateTime(message.updatedAt)}</time>
        {/* A scheduled message was last updated when it was created: say when it will be sent */}
        {message.status === 'SCHEDULED' && (
          <span className="text-sm text-text-muted">
            Sends <time dateTime={message.scheduledAt}>{madridDateTime(message.scheduledAt)}</time>
          </span>
        )}
      </span>
    ),
  },
  { header: 'Status', cell: (message) => <MessageStatusBadge status={message.status} /> },
]

/** D5: the SMS messages sent and scheduled, so the agency can call when one fails. Read only */
function Messages() {
  const [load, setLoad] = useState<Load>({ status: 'loading' })
  // Each "Try again" adds one, so the effect asks again
  const [attempt, setAttempt] = useState(0)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const controller = new AbortController()
    getAgencyMessages(controller.signal)
      .then((messages) => {
        if (controller.signal.aborted) return
        setLoad({ status: 'ready', messages })
      })
      .catch((error: unknown) => {
        // Leaving the page cancels the call: that is not an error to show
        if (controller.signal.aborted) return
        if (isSignedOut(error)) {
          setLoad({ status: 'signed-out' })
          return
        }
        setLoad({ status: 'error', message: errorMessage(error) })
      })
    return () => controller.abort()
  }, [attempt])

  if (load.status === 'signed-out') {
    return <SignInRedirect />
  }

  function tryAgain() {
    setLoad({ status: 'loading' })
    setAttempt((count) => count + 1)
    // "Try again" is about to disappear, so the focus goes to the page heading (WCAG 2.4.3)
    headingRef.current?.focus()
  }

  return (
    // wrap-anywhere: names come from visitors and owners, and one long word must never push
    // the table wider than a 320 px phone (WCAG 1.4.10), as in D2
    <div className="flex flex-col gap-7 wrap-anywhere">
      <DashboardHeading ref={headingRef}>Messages</DashboardHeading>

      <Card>
        {load.status === 'loading' && (
          <p role="status" className="text-text-muted">
            Loading messages…
          </p>
        )}

        {load.status === 'error' && (
          <div className="flex flex-col items-start gap-4">
            <Alert variant="error">{load.message}</Alert>
            <Button variant="secondary" onClick={tryAgain}>
              Try again
            </Button>
          </div>
        )}

        {load.status === 'ready' &&
          (load.messages.length > 0 ? (
            <DataTable
              caption="SMS messages"
              columns={columns}
              rows={load.messages}
              getRowKey={(message) => message.id}
            />
          ) : (
            <p className="text-text-muted">No messages yet</p>
          ))}
      </Card>
    </div>
  )
}

export default Messages
