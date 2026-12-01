import { useEffect, useRef, useState } from 'react'
import { Alert, Button, Card } from '../../../components/ui'
import { errorMessage, getAgencyMessages, isSignedOut } from '../api'
import type { AgencyMessage } from '../types'
import { madridDateTime } from '../visitTime'
import DashboardHeading from './DashboardHeading'
import DataTable, { type Column } from './DataTable'
import FailedMessagesCard from './FailedMessagesCard'
import { messageLabel } from '../messageLabels'
import MessageRelatedTo from './MessageRelatedTo'
import MessageStatusBadge from './MessageStatusBadge'
import SectionHeading from './SectionHeading'
import SignInRedirect from './SignInRedirect'

type Load =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; messages: AgencyMessage[] }
  | { status: 'signed-out' }

const columns: Column<AgencyMessage>[] = [
  { header: 'Recipient', cell: (message) => message.recipientName },
  { header: 'Message', cell: messageLabel },
  { header: 'Related to', cell: (message) => <MessageRelatedTo message={message} /> },
  {
    // The list is ordered by this time, so it is the one the column shows. Aligned to the start,
    // as every column of a table with even columns (docs/design-system.md → Tables)
    header: 'Updated',
    cell: (message) => (
      <span className="flex flex-col items-end gap-0.5 md:items-start">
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

  // Derived while rendering: the failed ones also stay in the full list, in their place
  const failed =
    load.status === 'ready' ? load.messages.filter((message) => message.status === 'FAILED') : []

  return (
    // wrap-anywhere: names come from visitors and owners, and one long word must never push
    // the table wider than a 320 px phone (WCAG 1.4.10), as in D2
    <div className="flex flex-col gap-7 wrap-anywhere">
      <DashboardHeading ref={headingRef}>Messages</DashboardHeading>

      {load.status === 'loading' && (
        <Card>
          <p role="status" className="text-text-muted">
            Loading messages…
          </p>
        </Card>
      )}

      {load.status === 'error' && (
        <Card className="flex flex-col items-start gap-4">
          <Alert variant="error">{load.message}</Alert>
          <Button variant="secondary" onClick={tryAgain}>
            Try again
          </Button>
        </Card>
      )}

      {load.status === 'ready' && (
        <>
          {failed.length > 0 && <FailedMessagesCard messages={failed} />}

          <Card className="flex flex-col gap-4">
            <SectionHeading>All messages</SectionHeading>
            {load.messages.length > 0 ? (
              <DataTable
                caption="All messages"
                evenColumns
                columns={columns}
                rows={load.messages}
                getRowKey={(message) => message.id}
              />
            ) : (
              <p className="text-text-muted">No messages yet</p>
            )}
          </Card>
        </>
      )}
    </div>
  )
}

export default Messages
