import candeZamora from '../../assets/team/cande-zamora.webp'
import damarisCastro from '../../assets/team/damaris-castro.webp'
import irinaIchim from '../../assets/team/irina-ichim.webp'
import katLeverton from '../../assets/team/kat-leverton.webp'
import maylethCarrascal from '../../assets/team/mayleth-carrascal.webp'
import vivianaAndrango from '../../assets/team/viviana-andrango.webp'
import { MessageSquare, PhoneCall, ShieldCheck, Smartphone, Video } from 'lucide-react'

export const VONAGE_STORY_PATH = '/built-with-vonage'

export const INTEGRATIONS = [
  {
    id: 'verify',
    api: 'Verify API',
    icon: ShieldCheck,
    title: 'Verify: a phone you can reach',
    summary: 'A small check before a meaningful commitment.',
    paragraphs: [
      'Before a visitor books or an owner submits a listing request, Peephole checks access to their phone number. In the SMS path, Vonage sends a six-digit code and checks the code the person enters.',
      'Our server connects the result to the same browser, phone number and purpose. A verified number can then be used for the booking or listing request it belongs to.',
    ],
    steps: [
      'Start the phone check',
      'Verify sends an SMS code',
      'The person enters the code',
      'The server checks it with Verify',
    ],
    note: 'A verified phone confirms access to a number. It does not establish legal identity or ownership of a property.',
    source: 'phone-verification',
    docs: 'https://developer.vonage.com/en/verify/getting-started',
  },
  {
    id: 'silent-authentication',
    api: 'A channel of Verify',
    icon: Smartphone,
    title: 'Silent Authentication: a check through the mobile network',
    summary: 'Less typing, with an SMS path when needed.',
    paragraphs: [
      'On a supported mobile connection, verification can begin with Silent Authentication. The browser opens the check URL in the same tab, the mobile network performs its check, and the person returns to Peephole. Our server checks the returned code and the saved form is restored.',
      'For real numbers, the workflow includes SMS as a fallback. Signed status callbacks also let the server respond when the browser never returns. Silent Authentication is part of Verify, rather than a fifth, separate integration.',
    ],
    steps: [
      'Start the Verify workflow',
      'Open the mobile check URL',
      'Return to Peephole',
      'Check the result or continue by SMS',
    ],
    note: 'The Virtual Operator is a test environment: +990 numbers exercise the silent flow without a live mobile operator and have no SMS fallback. A recorded test with +990 is not a live network verification.',
    source: 'silent-authentication',
    docs: 'https://developer.vonage.com/en/verify/concepts/workflow',
  },
  {
    id: 'video',
    api: 'Video API',
    icon: Video,
    title: 'Video: see it together, live',
    summary: 'Move beyond the listing photos.',
    paragraphs: [
      'The visitor keeps a personal room link and can create a link to share with guests. An agent enters from the signed-in agency dashboard. The first accepted entry creates the visit’s Video session; later arrivals use that same session.',
      'Peephole issues a token on the server that expires when the room closes. Each browser then connects directly to Vonage, publishes its camera and microphone, and receives the other participants’ streams. Our room supplies the controls and the Visitor, Guest and Agency labels.',
    ],
    steps: [
      'Check room access',
      'Create or reuse the session',
      'Issue a video token',
      'Browsers join Vonage Video',
    ],
    note: 'Room links are copied from the confirmation page, never sent by SMS. The room opens 10 minutes before the visit and closes 15 minutes after its scheduled end.',
    source: 'video-visit',
    docs: 'https://developer.vonage.com/en/video/getting-started',
  },
  {
    id: 'messages',
    api: 'Messages API',
    icon: MessageSquare,
    title: 'Messages: keep the next step clear',
    summary: 'A confirmation is only useful if you know what happened to it.',
    paragraphs: [
      'A booking saves its confirmation message in the same database transaction. A scheduled task sends the SMS afterwards, so a failure at the provider does not undo the booking. These notifications use Messages, separately from the verification codes sent by Verify.',
      'The server also creates an SMS when an owner’s request is received and when the agency approves or rejects it. Signed delivery callbacks update the saved message status. Submitted means accepted for sending; Delivered means a delivery report has arrived.',
    ],
    steps: [
      'Save the booking or review',
      'Save its scheduled message',
      'Send through Messages',
      'Record the delivery callback',
    ],
    note: 'Notifications contain no room or payment links. Temporary sending errors are retried within a 10-minute window. Visit reminders remain planned.',
    source: 'messages',
    docs: 'https://developer.vonage.com/en/messages/concepts/messages-status-callbacks',
  },
  {
    id: 'voice',
    api: 'Voice API',
    icon: PhoneCall,
    title: 'Voice: one question after the visit',
    summary: 'Keep looking out for the visitor after the screen goes quiet.',
    paragraphs: [
      'After an eligible visit’s scheduled end, Peephole calls the visitor’s verified phone with a configurable delay. A question in Spanish asks whether anyone requested money before signing. Pressing 1 records a report for the agency; pressing 2 records that nobody did.',
      'The call uses a spoken prompt and one keypad input. Signed input and status callbacks return the result to our server. A report appears in the agency dashboard, where a person can decide what to do next.',
    ],
    steps: [
      'Find an eligible visit',
      'Place the Voice call',
      'Receive the keypad callback',
      'Show an alert for key 1',
    ],
    note: 'Calls run between 09:00 and 21:00 Madrid time, are not recorded and are not repeated if unanswered. Eligibility uses the record that the server issued the visitor a video token, not a measurement of time spent in the call.',
    source: 'post-visit-call',
    docs: 'https://developer.vonage.com/en/voice/voice-api/ncco-reference',
  },
]

export const REPOSITORY_URL =
  'https://github.com/femCodersClub-vonage-program/secure-property-viewing'

export const FEMCODERS_CLUB_URL = 'https://www.femcodersclub.com/'
export const FEMCODERS_CLUB_GITHUB_URL = 'https://github.com/femcodersclub'

/** One list for the footer and the story, so a name or a profile changes in one place. Photos are their GitHub avatars. */
export const TEAM = [
  {
    name: 'Irina Ichim',
    photo: irinaIchim,
    role: 'Tech lead and mentor',
    href: 'https://www.linkedin.com/in/irina-ichim-desarrolladora/',
    built:
      'The architecture, the specs and the reviews, the post-visit safety call with Voice and the owner’s SMS.',
  },
  {
    name: 'Cande Zamora',
    photo: candeZamora,
    role: 'Full Stack Developer',
    href: 'https://www.linkedin.com/in/cande-zamora-125301349/',
    built:
      'The visit booking endpoints, the demo catalog with its photos and the shared error handling of the API.',
  },
  {
    name: 'Mayleth Carrascal',
    photo: maylethCarrascal,
    role: 'Backend Developer',
    href: 'https://www.linkedin.com/in/maylethcarrascal/',
    built:
      'Phone verification with Verify and Silent Authentication, the confirmation SMS with Messages and the agency sign-in.',
  },
  {
    name: 'Kat Leverton',
    photo: katLeverton,
    role: 'Accessibility, QA & Full Stack',
    href: 'https://www.linkedin.com/in/kat-leverton/',
    built:
      'The design system and its shared components, the property catalog and the property pages.',
  },
  {
    name: 'Viviana Andrango',
    photo: vivianaAndrango,
    role: 'Full Stack Developer',
    href: 'https://www.linkedin.com/in/viviana-andrango/',
    built:
      'The live video visit room with Vonage Video, and the screens where owners list a property.',
  },
  {
    name: 'Damaris Castro',
    photo: damarisCastro,
    role: 'Full Stack Developer',
    href: 'https://www.linkedin.com/in/damariscastro/',
    built:
      'The agency dashboard: the overview, the visits calendar, the listing requests and the messages.',
  },
] as const
