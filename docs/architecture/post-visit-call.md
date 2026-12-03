# Voice: the post-visit safety call

After a video visit, Peephole calls the visitor's verified phone and asks one question in Spanish: whether anyone asked her for money before signing. Pressing 1 creates an alert on the agency dashboard. The rules are in the [post-visit call spec](../../specs/post-visit-call.md).

```mermaid
sequenceDiagram
  accTitle: The post-visit safety call with the Voice API
  accDescr: Every 60 seconds the server looks for confirmed visits that ended at least 15 minutes earlier and where the visitor got a token. Between 9:00 and 21:00 in Madrid it claims the visit and creates a call with the NCCO inline. The visitor presses a key, Vonage sends it to the input webhook, and the server answers with a closing message. Key 1 becomes an alert on the agency dashboard.

  actor V as Visitor
  actor A as Agency
  participant S as server
  participant DB as PostgreSQL
  participant VC as Vonage Voice

  loop Every 60 seconds, when calls are on
    S->>DB: Confirmed visits where the visitor got a token, ended 15 minutes to 2 hours ago, with no call yet
    alt Between 09:00 and 21:00, Madrid time
      S->>DB: Claims the visit with a CALLING row, saved before calling
      S->>VC: Creates the call: NCCO inline, machine detection that hangs up on voicemail
    else Outside those hours
      S->>DB: SKIPPED, with no call
    end
  end
  Note over S,VC: The NCCO is a talk action in Spanish that the key can interrupt, then an input action for one DTMF key with 8 seconds to answer
  VC->>V: Calls her and asks the question
  V->>VC: Presses 1 or 2
  VC->>S: Input webhook with the key, with a signed JWT
  S->>DB: ANSWERED, with the answer
  S-->>VC: Closing NCCO: one talk action
  VC-->>V: Thanks, and with 1, a reminder not to pay before signing
  VC-)S: Event webhooks with the status of the call
  Note over S: A call that ends without an answer is NOT_REACHED. No visit is ever called twice
  A->>S: Opens the dashboard
  S-->>A: Visits to review: the 5 most recent key 1 answers of the last 14 days
```

## What the visitor hears

| When | In Spanish | In English |
| :---- | :---- | :---- |
| The question | Hola, te llamamos de Peephole por la videovisita que acabas de hacer. Si alguien te ha pedido dinero, una señal o cualquier pago antes de firmar el contrato, pulsa 1. Si no, pulsa 2. | Hello, this is Peephole calling about the video visit you have just had. If anyone has asked you for money, a deposit or any payment before signing the contract, press 1. If not, press 2. |
| Key 1 | Gracias. Hemos avisado a la agencia. No hagas ningún pago antes de firmar el contrato. | Thank you. We have told the agency. Don't make any payment before signing the contract. |
| Key 2 | Gracias por tu respuesta. Que vaya muy bien la búsqueda. | Thank you for your answer. Good luck with your search. |
| No valid key | No hemos recibido tu respuesta. Gracias y hasta pronto. | We didn't get your answer. Thank you, and goodbye. |

## Details that matter

- **No answer URL.** The NCCO goes inside the create-call request, so Vonage only calls back for the key and the status
- **The wait** after the visit is `POST_VISIT_CALL_DELAY_MINUTES`, 15 minutes by default
- **Signed webhooks.** The server rejects any Voice webhook without a valid signature or whose body does not match the token's `payload_hash`
- **The visitor must have entered the room.** The server only knows she got a token, which is when `visitor_joined_at` is recorded
