# User journeys

The application has three journeys: one for visitors, one for property owners and the agency dashboard.

The public navigation also links to **Built with Vonage** at `/built-with-vonage`, an editorial explanation of Verify, Silent Authentication, Video, Messages and Voice. A dedicated home page section opens the same article. It makes no API calls and links to the implementation documentation.

The screen map below is an initial mock. Screens may change during development; the specs in `specs/` are the reference for what gets built.

![Screen map mock: journey A for visitors with 7 screens, journey B for property owners with 6 screens, and the agency dashboard with 5 screens, as listed below.](images/screen-map.webp)

## Journey A · Visitor

Wants to visit a property. No sign-up needed: verifying their phone number is enough.

1. Home  
2. Property catalog + map  
3. Property details  
4. Select date and time  
5. Phone verification  
6. Confirmation  
7. Video visit

After the visit, Peephole calls the visitor with one safety question. It is a phone call, not a screen, and it is described in the [post-visit call spec](../specs/post-visit-call.md).

## Journey B · Property owner

Wants to list their property. Verifies their phone number and validates the request in a video call with the agency.

1. List my property  
2. Owner information  
3. Property details  
4. Phone verification  
5. Request submitted  
6. Video call with the agency

## Agency dashboard

Manages properties, requests and visits.

Every agency screen needs a signed-in agent; a signed-out agent goes to the sign-in page first.

1. Dashboard  
2. Listing requests  
3. Request details  
4. Visits calendar  
5. Messages and notifications

## Build status

What works in `dev` on December 3, 2026. Each spec in `specs/` describes the full feature; this table says how much of it is built.

| Journey | Built | Not built yet |
| :---- | :---- | :---- |
| A · Visitor | Screens 1 to 7: catalog with map, which switches between the list and the map on small screens, details, calendar, phone verification, confirmation and video visit. The confirmation SMS (#87). Silent Authentication, on in Railway with the SMS code as its fallback; the demo shows the silent check with a `+990` number in Vonage's test environment. The post-visit call and its alerts on the dashboard, tested with a real call. The rear camera for the agency in the video visit (#121), tried on Railway, and the agency's video shown large once two or more people are in the call. The agency's camera switch and the muted icon (#133), still to be checked on real phones | — |
| B · Property owner | Screens 1 to 5: list my property, owner information, property details, phone verification, and the confirmation. Silent Authentication as in journey A, with the SMS code as its fallback. The server receives the listing requests (`POST /api/listing-requests`) and sends the owner an SMS when the request is received, approved or rejected (#128) | Step 6, the video call with the agency, has no spec yet |
| Agency dashboard | Sign-in, screen 1 (the dashboard), screens 2 and 3 (listing requests and their details), screen 4 (the visits calendar) and screen 5 (the messages). The server of screens 2 and 3: listing, viewing, approving and rejecting requests (#57), and of screen 5 (#120) | — |
