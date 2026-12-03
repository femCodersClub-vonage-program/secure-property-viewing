# Verify: phone verification by SMS code

Visitors and owners verify their phone before booking a visit or sending a listing request. The SMS with the code comes from Verify, which creates and checks the code. It is not sent through the Messages API, which only carries Peephole's own notifications.

The rules are in the [phone verification spec](../../specs/phone-verification.md). From a phone's browser, the verification first tries [Silent Authentication](silent-authentication.md), and the SMS code is its fallback.

```mermaid
sequenceDiagram
  accTitle: Phone verification by SMS code
  accDescr: The client asks the server to start a verification, and the server asks Verify to send a 6-digit code by SMS. The person types the code, and the server checks it with Verify. The code expires after 5 minutes and allows 3 wrong attempts. A new code can be asked for 32 seconds after the start.

  actor U as Visitor or owner
  participant C as client
  participant S as server
  participant VY as Vonage Verify

  U->>C: Enters her phone number
  C->>S: POST /api/phone-verifications
  Note over S: At most 5 starts per number and 30 in total per hour, or 429 VERIFICATION_LIMIT_REACHED
  S->>VY: Starts a request: brand Peephole, one sms step, 6-digit code, 300 seconds
  VY-->>S: request_id
  Note over S: Stores a hash of the number, never the number itself
  S-->>C: Verification id, and when a new code can be asked for
  VY-->>U: SMS with the code
  U->>C: Enters the code
  C->>S: POST /api/phone-verifications/{id}/check
  alt More than 5 minutes after the start
    S-->>C: 422 VERIFICATION_EXPIRED, without calling Verify
  else Within the 5 minutes
    S->>VY: Checks the code
    alt Right code
      VY-->>S: Completed
      S-->>C: VERIFIED
    else Wrong code, first or second
      S-->>C: 422 VERIFICATION_CODE_INVALID
    else Wrong code, third
      S-->>C: 429 VERIFICATION_TOO_MANY_ATTEMPTS, and the verification is FAILED
    end
  end
  opt She asks for a new code, from 32 seconds after the start
    C->>S: POST /api/phone-verifications again
    S->>VY: Cancels the previous request
    S->>VY: Starts a new request, SMS only
  end
```

## Using the verification

The booking or the listing request sends the verification id. The server accepts it only if it is `VERIFIED`, for the same purpose and phone, started from the same browser session and not used before. Otherwise it answers `422 PHONE_VERIFICATION_INVALID`. A visit also has to be booked within 30 minutes of the verification.
