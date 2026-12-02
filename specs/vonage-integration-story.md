# Vonage integration story

- **Status:** Approved
- **Issue:** None, built directly on `dev`
- **Journey:** Public editorial page, linked from the main navigation and home page

## Problem

People watching the Peephole demo need an accessible, visual explanation of how the project uses Vonage. The repository contains the technical details, but the public application has no dedicated article that connects the APIs to the visitor and owner journeys.

The page should tell a coherent story during a recorded demo and remain useful afterwards as a shareable explanation. It must describe implemented behavior accurately and make the difference between the application and the Vonage test environment clear.

## User stories

- As a demo viewer, I want to understand the purpose of each Vonage integration without having to read source code.
- As a technical reviewer, I want to follow the flow from the browser through the server to Vonage and its callbacks, with links to implementation documentation.
- As the presenter, I want a direct navigation link and a clear reading order so that I can open the article and explain it during the recording.

## Acceptance criteria

- [ ] A public page at `/built-with-vonage` uses the existing public header and footer and sets a descriptive document title.
- [ ] The main and footer navigation include a `Built with Vonage` link, with the current page marked through the existing navigation component.
- [ ] A dedicated home page section, after `How it works` and before the owner band, introduces the story and links to the article with `Explore the integrations`.
- [ ] The article has one main heading, an introduction, a local contents navigation, an overview flow and sections for Verify SMS, Silent Authentication, Video, Messages and Voice.
- [ ] The overview connects phone verification, booking, confirmation SMS, the video visit, the post-visit call and the agency alert. The owner flow explains request receipt, agency review and the resulting SMS separately.
- [ ] Silent Authentication is identified as a Verify channel. Verification SMS and Messages notifications are clearly distinguished.
- [ ] The article describes existing server behavior and checks pending UI claims against the integrated branch before publication. It does not present planned reminders, owner video calls, WhatsApp or recordings as available.
- [ ] The article explains that `+990` is the Virtual Operator test path, has no SMS fallback and does not demonstrate a live mobile operator check.
- [ ] Every visual flow has an equivalent readable text description and remains understandable without color, animation or a wide screen.
- [ ] Diagram content and article text are rendered locally, with no new dependency, remote diagram service, embedded repository page or live Vonage call.
- [ ] Links to the repository integration guide, architecture and relevant specs use descriptive labels. Official Vonage references support the API explanations.
- [ ] A team section, before "Explore the code", shows each person's photo, name linked to LinkedIn, role and what they built, from the same list as the footer. The cards start in a random order and two of them slowly trade places every few seconds; the movement stops on hover, on keyboard focus, with a visible button and with `prefers-reduced-motion: reduce`.
- [ ] "Explore the code" links to the FemCoders Club website, and to its GitHub organization.
- [ ] The page and home section use existing public-site tokens and shared components, meet the project's AA code rules, and work at 320 px and 200% zoom. Any motion respects `prefers-reduced-motion`.
- [ ] Tests use roles and accessible names to cover direct routing, navigation, the home entry point, contents links, all API sections and the distinction between implemented and planned behavior.

## Out of scope

- A blog engine, article index, CMS, authoring interface, search or comments.
- Server endpoints, database changes, credentials or real verification, messaging or call actions.
- Updating all existing repository documentation as part of this feature.
- Publishing or deploying the application, opening a pull request or merging it.
- A new diagram renderer dependency. Mermaid documentation remains a separate follow-up.

## Agreed presentation

- Language: English, matching the existing public application.
- Navigation label: `Built with Vonage`; article heading: `Behind a safer property visit`.
- Reuse existing design tokens, components and styles. No new tokens, shared variants or dependencies.

## Technical plan

### Data

Static editorial content in the client. No tables, migrations, tracking or user input.

### API

No new endpoints and no data fetches. Opening the article must not contact Vonage or require a signed-in agency session.

### Vonage

The article explains the existing integrations, rather than adding one. Validate API statements through the Vonage Documentation MCP Server when available; otherwise report its absence and use the official documentation as `docs/vonage.md` permits.

Implementation references:

- Verify: `server/src/main/java/com/peephole/server/vonage/VonagePhoneVerifier.java` and `client/src/features/phone-verification/`.
- Video: `server/src/main/java/com/peephole/server/videovisit/VideoVisitService.java` and `client/src/features/video-visit/videoClient.ts`.
- Messages: `server/src/main/java/com/peephole/server/message/MessageService.java`, `MessageDispatcher.java` and `listing/ListingRequestService.java`.
- Voice: `server/src/main/java/com/peephole/server/postvisitcall/` and `vonage/VonageVoiceCaller.java`.

### Client

- Add `src/pages/VonageStoryPage.tsx` as the route composition and register it under `PublicLayout` in `src/routes.tsx`.
- Place the article, its static content, small visual flows and home teaser in `src/features/vonage-story/`. Export public components and the route constant through its `index.ts`.
- Keep navigation integration in `features/public-site`, using the route constant exported by the new feature.
- Reuse `Link`, `Card` and existing icons from `lucide-react`. Use native `article`, `section`, `nav`, headings and lists. Avoid decorative interactive controls.
- Build the diagrams from semantic HTML and CSS with existing Tailwind utilities. Use ordered steps and labeled branches that wrap or stack on small screens. Decorative connectors are hidden from assistive technology; their meaning is also written in text.
- Keep the article body in a readable column around 65 characters wide, with wider visual sections where useful. A desktop contents rail can sit beside it; on small screens it becomes an ordinary contents block above the article.
- Use the public site's serif display face and body font, white reading surfaces, dark purple feature panels and primary purple links. Pink remains decoration on appropriate dark surfaces, following `docs/design-system.md`.
- The hero pairs the title and short introduction with an original HTML/CSS illustration of a visit connected to the four APIs. No stock image or new bitmap asset is required.
- The home teaser uses a dark purple section, one short paragraph, the four API names and a single article link. It complements the existing `How it works` section without repeating its four cards.
- Update `docs/design-system.md` with the approved editorial layout, `docs/user-journeys.md` with the public entry point, and the specs index when implementing the feature. README translations only change if their content changes.

### Proposed article copy

The starting draft. The page's own wording, in `client/src/features/vonage-story/`, is the current version.

**Eyebrow:** Built with Vonage

**Title:** Behind a safer property visit

**Introduction:** A phone check before booking. A property seen live. A confirmation from Peephole. One safety question after the visit. Here is how we connect Vonage APIs around the moments that matter.

**The whole journey**

The browser handles the experience. Peephole's server checks the rules, stores the records and calls Vonage with credentials that stay on the server. For the video itself, each participant's browser connects to Vonage with a token issued by Peephole.

Overview: verify the phone → book the visit → send its confirmation → join the video visit → place the safety call → show an alert if the visitor reports a request for money.

**Verify: start with a phone the person can use**

Visitors verify their phone before booking, and owners verify theirs before submitting a listing request. In the SMS path, Vonage sends a six-digit code and checks the code the person enters. Peephole ties the verified result to the browser and the purpose of the request.

This confirms access to the phone number. It does not establish legal identity or ownership of a property.

Visual: browser → Peephole server → Verify → verification SMS → person enters code → server checks it with Verify.

**Silent Authentication: let the mobile network do the check**

On a supported mobile connection, Peephole can start Verify with Silent Authentication before the SMS step. The browser follows the check URL in the same tab and returns to Peephole, which checks the returned code. The form is restored so the person can continue.

When the silent path cannot complete, the normal workflow can continue by SMS. Signed status callbacks also let the server respond when the browser never returns.

Demo note: a `+990` number uses Vonage's Virtual Operator. It exercises the test flow without a live mobile network and has no SMS fallback.

Visual: browser → server → Verify → browser check URL → mobile network check → return to Peephole → server checks the result; a separate branch shows SMS fallback.

**Video: see the property together**

The visitor keeps a room link and can create a link to share with guests. The agency enters from its signed-in dashboard. The first accepted entry creates the visit's Vonage Video session, and everyone joins the same session with a server-generated token.

The browser publishes camera and microphone and subscribes to the other participants. Peephole provides the room controls and the Visitor, Guest and Agency labels. Room links are copied from the confirmation page, never sent in an SMS.

Visual: room link or agency session → Peephole access check → create or reuse Video session → issue token → browsers connect to Vonage Video.

**Messages: keep the next step clear**

Peephole uses the Messages API for notification SMS, separately from the codes sent by Verify. A booking saves its confirmation message in the same transaction. A scheduled task sends it afterwards, and signed delivery callbacks update its status.

The same system sends an owner a message when a listing request is received and when the agency approves or rejects it. Approval publishes the property in the same transaction as the review. The SMS contains no room link or payment link.

Sending and delivery are different events: a submitted message has been accepted for sending; a delivered message has a delivery report. Visit reminders remain planned.

Visual: booking or request/review → save message → scheduled sender → Messages → SMS → signed status callback → stored delivery status.

**Voice: ask one question after the visit**

For eligible visits, Peephole calls the visitor's verified phone after the scheduled visit end, with a configurable delay. The question is spoken in Spanish: has anyone asked for money before signing? Pressing 1 records a report and makes it available as an alert on the agency dashboard. Pressing 2 records that nobody did.

The call uses a talk action and one keypad input. Signed input and status callbacks return the result to Peephole. Calls are limited to 09:00 to 21:00 Madrid time, are not recorded and are not repeated when unanswered. Eligibility uses the server's record that it issued a video token to the visitor, rather than a measurement of time spent in the call.

Visual: eligible visit → scheduled caller → Voice talk and keypad input → signed callback → saved response → agency alert for key 1.

**Explore the implementation**

Link to the repository's Vonage integration guide, architecture diagrams and feature specs. Explain which parts use the test environment in the recorded demo and keep implemented capabilities separate from future work. Do not describe unmerged screens as available.

### Validation

- Add behavior tests for the article route, header and footer links, home teaser and contents destinations.
- Check that copy covers every integration, identifies Silent Authentication as part of Verify, and labels the Virtual Operator path and planned reminders explicitly.
- Run the applicable client tests, lint and build; format changed client files using the project's formatter without rewriting unrelated files.
- Review AA requirements in code. When a running client and existing browser tools are available, check Tab and Shift+Tab order and visible focus; report anything not verified.
- Preview desktop and narrow layouts when tools are available, including the article's visual flows. No tests or preview actions call real Vonage APIs.
