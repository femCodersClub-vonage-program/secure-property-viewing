# Video: the video visit

The visitor, her guests and the agent meet in one Vonage Video session. The server creates the session and signs a token for each person. The browser then connects straight to Vonage, so audio and video never go through Peephole's server. The rules are in the [video visit spec](../../specs/video-visit.md).

```mermaid
sequenceDiagram
  accTitle: The video visit
  accDescr: After booking, the visitor gets her room link and up to 4 guest links. On the day, each person opens a link, the server creates the session for the first one and returns a token, and the browser connects to Vonage Video. The agent joins from the dashboard with the rear camera.

  actor V as Visitor
  actor G as Guests
  actor A as Agent
  participant C as client, in each browser
  participant S as server
  participant VV as Vonage Video

  Note over V,S: After booking, from the same browser
  V->>C: Asks for her room link
  C->>S: POST /api/visits/{id}/room-links, role VISITOR
  S-->>C: Room link, shown once. The server keeps only a hash of its token
  V->>C: Asks for a link to share
  C->>S: POST /api/visits/{id}/room-links, role GUEST
  S-->>C: Guest link: up to 4 per visit, each one for anyone she shares it with
  V-->>G: Shares the guest link herself. Peephole never sends it

  Note over V,VV: On the day, from 10 minutes before the start to 15 minutes after the end
  V->>C: Opens her room link
  C->>S: POST /api/room-links/video-token, with the link's token
  opt First person to enter
    S->>VV: Creates a routed session, with the visit row locked
    VV-->>S: sessionId, saved on the visit
  end
  S->>S: Signs a PUBLISHER token with her role, valid until the room closes
  Note over S: For the visitor it records visitor_joined_at: she got a token, which does not prove she stayed
  S-->>C: applicationId, sessionId, token, role and closing time
  C->>VV: initSession, connect with the token, then publish
  VV-->>C: The others' streams, subscribed to one by one
  G->>C: Open the guest link: the same steps, with the role GUEST
  A->>C: Joins from the dashboard, signed in
  C->>S: POST /api/agency/visits/{id}/video-token
  S-->>C: Token with the role AGENCY
  C->>VV: Publishes with the rear camera, not mirrored. The agent can switch to the front one
  Note over C,VV: At the closing time, each browser leaves the call
```

## Details that matter

- **Tokens are signed on the server** with the Java Server SDK, without calling Vonage. Their only data is the role, which each browser reads to label every video
- **Outside the room's window**, the token request answers `409 VIDEO_VISIT_NOT_OPEN`, with the opening time when it is too early
- **Four guest links are not four guests.** A link can be shared with several people, so the number of people in the call has no fixed limit
- **The agency's video is the large one** once two or more people are in the call, because it shows the property
- **Credentials never reach the browser.** It only receives the application ID, the session ID and its own token
