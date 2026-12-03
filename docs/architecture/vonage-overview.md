# How Peephole uses Vonage

Peephole uses four Vonage APIs: Verify, Video, Messages and Voice. Silent Authentication is a Verify channel, and it has its own diagram because the browser and the mobile operator take part in it. This page shows the whole picture, and each API has a diagram of its own:

- [Verify: phone verification by SMS code](verify-sms.md)
- [Verify: Silent Authentication, with the SMS code as its fallback](silent-authentication.md)
- [Video: the video visit](video-visit.md)
- [Messages: SMS notifications](messages.md)
- [Voice: the post-visit safety call](post-visit-call.md)

How each integration is built is described in [Vonage integration](../vonage.md).

## The pieces

The browser only talks to Peephole. The server is the only part with Vonage credentials, and Vonage reports back to it through signed webhooks. There are two exceptions. In the video visit, once the server has given the browser a token, audio and video go straight between the browser and Vonage. In Silent Authentication, the browser opens Verify's check URL over mobile data.

```mermaid
flowchart LR
  accTitle: Peephole and the Vonage APIs
  accDescr: Visitors, owners and the agency use the client, which calls the server. The server stores data in PostgreSQL and calls Verify, Video, Messages and Voice. Verify, Messages and Voice reach people's phones, and they report back to the server through webhooks. The browser joins the video call directly, and for Silent Authentication it opens Verify's check URL over mobile data.

  subgraph People
    V[Visitor]
    O[Owner]
    A[Agency]
  end
  subgraph Peephole
    C["client<br/>web app in the browser"]
    S["server<br/>API and business logic"]
    DB[(PostgreSQL)]
  end
  subgraph Vonage
    VY["Verify<br/>SMS code and Silent Authentication"]
    VV[Video]
    VM[Messages]
    VC[Voice]
  end
  MO[Mobile operator]
  PH[Phones of visitors and owners]

  V --> C
  O --> C
  A --> C
  C -->|"/api"| S
  S --> DB
  S -->|starts and checks verifications| VY
  C -->|"check URL, over mobile data"| VY
  VY <-->|confirms the number| MO
  S -->|creates the session| VV
  C <-->|"audio and video, with the server's token"| VV
  S -->|sends SMS| VM
  S -->|places the call| VC
  VY -->|SMS code| PH
  VM -->|notifications| PH
  VC -->|safety call| PH
  VY -.->|status webhook| S
  VM -.->|status webhooks| S
  VC -.->|key and status webhooks| S
```

Dashed arrows are webhooks: Vonage calling the server.

## The visitor's story

A visitor finds a property, verifies her phone, books a video visit and gets an SMS. On the day, she enters the room with the agent, who shows the property with the rear camera. After the visit, Peephole calls her with one safety question, and a "yes" becomes an alert for the agency.

```mermaid
sequenceDiagram
  accTitle: The visitor's story
  accDescr: The visitor verifies her phone with Verify and books a visit. Messages sends her the confirmation SMS. On the day, she and the agent join the video call. After the visit, Voice calls her, and if she presses 1 the agency sees an alert on its dashboard.

  actor V as Visitor
  participant P as Peephole
  participant VY as Verify
  participant VM as Messages
  participant VV as Video
  participant VC as Voice
  actor A as Agency

  V->>P: Chooses a property and a time
  P->>VY: Verifies her phone, silently or with an SMS code
  VY-->>P: Phone verified
  P-->>V: Visit booked, with her room link and links for guests
  P->>VM: Confirmation SMS
  VM-->>V: Your video visit is confirmed
  Note over V,A: On the day of the visit
  V->>VV: Joins the room with a token from Peephole
  A->>VV: Joins from the dashboard and shows the property with the rear camera
  Note over V,A: After the visit
  P->>VC: Calls the visitor
  VC-->>V: Did anyone ask you for money before signing? Press 1 or 2
  V-->>VC: Presses 1
  VC-->>P: Key 1
  P-->>A: Alert on the dashboard: asked for money before signing
```

## The owner's story

An owner verifies her phone and sends a request to list her property. She gets an SMS when the agency receives the request, and another one with its decision. Approving it publishes the property in the catalog.

```mermaid
sequenceDiagram
  accTitle: The owner's story
  accDescr: The owner verifies her phone with Verify and sends her listing request. Messages tells her it was received. The agency reviews it: approving publishes the property, and either way Messages sends her the decision.

  actor O as Owner
  participant P as Peephole
  participant VY as Verify
  participant VM as Messages
  actor A as Agency

  O->>P: Fills in her details and her property's
  P->>VY: Verifies her phone, silently or with an SMS code
  VY-->>P: Phone verified
  P-->>O: Request submitted
  P->>VM: SMS
  VM-->>O: We have received your request
  A->>P: Reviews the request on the dashboard
  alt Approves it
    P->>P: Publishes the property in the catalog
    P->>VM: SMS
    VM-->>O: Your property has been approved and is now published
  else Rejects it, with a reason
    P->>VM: SMS
    VM-->>O: Your request has not been approved
    Note over P: The reason stays in Peephole and is not sent
  end
```

## What a verified phone proves

A verified phone tells Peephole that the person controls that number when she books or sends her request. It is one signal, together with the live video visit and the call after it. It does not prove someone's legal identity or who owns a property.
