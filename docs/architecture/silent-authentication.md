# Verify: Silent Authentication

Silent Authentication verifies a phone number through the mobile operator, with no code to type. Peephole tries it from a phone's browser, over mobile data, and falls back to the [SMS code](verify-sms.md) when the silent check cannot finish. The decisions are in the [Silent Authentication spec](../../specs/silent-authentication.md).

It only runs with `SILENT_AUTH_ENABLED=true`. The client tells a phone's browser by `navigator.userAgentData.mobile`, or by the `(pointer: coarse)` media query when the browser does not have it. A `+990` test number tries it from any browser.

```mermaid
sequenceDiagram
  accTitle: Silent Authentication with the SMS code as its fallback
  accDescr: The server starts a Verify workflow with a silent step followed by an SMS step. The browser opens the check URL in the same tab over mobile data, and the operator confirms the number. The browser comes back with a code, which the server checks. If the silent step fails, or the browser never comes back, the server moves the request on to the SMS step.

  actor U as Person on a phone
  participant C as client
  participant S as server
  participant VY as Vonage Verify
  participant MO as Mobile operator

  U->>C: Enters her phone number, from a phone's browser
  C->>S: POST /api/phone-verifications, asking for the silent check
  S->>VY: Starts a workflow: silent_auth with the redirect URL, then sms
  alt 412: the operator has not accepted Peephole
    S->>VY: Starts an SMS-only request instead
    S-->>C: SMS step
  else No check URL in the answer
    S-->>C: SMS step, which Verify has already started by itself
  else Check URL
    VY-->>S: request_id and check_url
    S-->>C: checkUrl
    C->>C: Saves the form in sessionStorage
    C->>VY: Opens the check URL in the same tab, over mobile data
    VY->>MO: Asks the operator about the connection
    MO-->>VY: Confirms the number, or not
    VY-->>C: Redirects to /verification/return, with request_id and code in the URL fragment
    C->>C: Goes back to the page she left, restores the form and removes the code from the address bar
    alt The browser comes back with request_id and code
      C->>S: POST /api/phone-verifications/{id}/silent-check
      S->>VY: Checks the code, a single attempt
      alt Code accepted
        VY-->>S: Completed
        S-->>C: VERIFIED, with no SMS
      else Code rejected
        S->>VY: next_workflow, to move on to SMS
        S-->>C: 422, so the screen shows the SMS code entry
      end
    else It comes back with an error, without a result, or with the back button
      C->>S: POST /api/phone-verifications/{id}/sms-fallback
      S->>VY: next_workflow, tried again up to 3 times 1 second apart on a 409
      S-->>C: SMS step
    else It never comes back
      VY-)S: Status webhook: the silent_auth step failed or expired
      S->>VY: next_workflow, unless the step expired and Verify has already moved on
    end
  end
```

## Details that matter

- **Signed webhook.** `POST /api/webhooks/verify/status` carries a JWT signed with the account's signature secret. The server rejects it without a valid signature, and checks the body against the token's `payload_hash` when the token has one
- **The test environment.** Vonage's Virtual Operator answers for `+990` numbers. It accepts only the silent step, so those numbers have no SMS fallback: a failed silent check ends the verification as `FAILED`, and the screen offers to start again
- **What gets stored.** `phone_verification.channel` records the channel that verified the phone, `SILENT_AUTH` or `SMS`. No screen shows it yet
