# Messages: SMS notifications

Peephole sends four kinds of SMS through the Messages API. Each one is saved in the same transaction as the change it reports, and a scheduled task sends it within a minute. Vonage first accepts the message and later reports whether it was delivered, and the agency can see both on its dashboard. The rules are in the [messages spec](../../specs/messages.md).

| When | To | Text |
| :---- | :---- | :---- |
| A visit is booked | Visitor | Peephole: your video visit for {title} is confirmed for {day} at {time}. |
| A listing request is sent | Owner | Peephole: we have received your request for {title}. The agency will review it and text you with its decision. |
| The agency approves it | Owner | Peephole: your property {title} has been approved and is now published. |
| The agency rejects it | Owner | Peephole: your request for {title} has not been approved. |

No message carries a link, and the rejection never includes the agency's reason.

```mermaid
sequenceDiagram
  accTitle: SMS notifications with the Messages API
  accDescr: A booking, a listing request or an agency decision saves its message as scheduled in the same transaction. Every 60 seconds the server sends the due messages to Vonage, outside any transaction, and retries temporary errors for 10 minutes. Vonage's status webhooks move each message to submitted, delivered or failed, and the agency sees the statuses on the dashboard.

  actor P as Visitor or owner
  actor A as Agency
  participant S as server
  participant DB as PostgreSQL
  participant VM as Vonage Messages

  S->>DB: The booking, request or decision, and its message as SCHEDULED, in one transaction
  loop Every 60 seconds, when sending is on
    S->>DB: Due messages: SCHEDULED, for now or earlier
    S->>VM: SMS, with the message id as client_ref, outside any transaction
    alt Accepted
      VM-->>S: message_uuid
      S->>DB: SUBMITTED
    else 429, 5xx or no answer
      S->>DB: Stays SCHEDULED, tried again for up to 10 minutes
    else Any other error
      S->>DB: FAILED
    end
  end
  VM-->>P: SMS
  VM-)S: Status webhook, with a signed JWT
  alt submitted
    S->>DB: SUBMITTED
  else delivered
    S->>DB: DELIVERED, final
  else rejected
    S->>DB: FAILED, final
  else undeliverable
    S->>DB: Back to SCHEDULED within the 10 minutes, FAILED after them
  end
  A->>S: Opens Messages on the dashboard
  S-->>A: Each message with its type, recipient and status. Failed ones also appear in a card above the list
```

## Details that matter

- **The phone and the text are never stored with the message.** The server reads the phone from the visit or the request, and builds the text, only when it sends it
- **A status for another message is ignored.** Once a `message_uuid` is saved, a webhook with a different one changes nothing, and statuses such as `read` are ignored too
- **Replies are not processed.** The inbound webhook checks the signature and answers `200`, so Vonage stops retrying
- **Visit reminders are not built.** The `REMINDER` type exists in the database, but nothing schedules it
