import { useEffect } from 'react'
import { useLocation } from 'react-router'
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  LockKeyhole,
  MessageSquare,
  PhoneCall,
  Route,
  ShieldCheck,
  Video,
  Workflow,
} from 'lucide-react'
import { Card, Link } from '../../../components/ui'
import {
  FEMCODERS_CLUB_GITHUB_URL,
  FEMCODERS_CLUB_URL,
  INTEGRATIONS,
  REPOSITORY_URL,
} from '../content'
import StoryFlow from './StoryFlow'
import TeamGrid from './TeamGrid'

function VonageStory() {
  const { hash, key } = useLocation()

  // The contents links only scroll: without this, the focus would stay on the link. The key is new on every click
  useEffect(() => {
    if (hash !== '') {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.focus({ preventScroll: true })
    }
  }, [hash, key])

  return (
    <main>
      <article>
        <div className="bg-brand-dark px-4 pt-12 pb-16 sm:px-10 sm:pt-16 sm:pb-20">
          <div className="mx-auto grid max-w-7xl items-center gap-section lg:grid-cols-2">
            <div className="flex max-w-xl flex-col gap-6">
              <p className="font-body text-sm font-semibold uppercase tracking-widest text-text-light">
                The Peephole story · Built with Vonage
              </p>
              <h1 className="font-display text-3xl font-bold text-balance text-text-light sm:text-4xl">
                Behind a safer property visit
              </h1>
              <p className="font-body text-lg leading-normal text-text-light">
                A phone check before booking. A property seen live. A confirmation from Peephole.
                One safety question after the visit.
              </p>
              <p className="max-w-lg font-body text-base leading-normal text-text-light">
                Four APIs, connected around the moments that matter. Here is how they work together,
                and what each one makes possible.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="#the-whole-journey" variant="outline-on-dark">
                  Follow the journey
                </Link>
              </div>
            </div>
            <div className="flex flex-col gap-6 border-t border-text-light/30 pt-6 lg:border-t-0 lg:border-l lg:pl-10 lg:pt-0">
              <div className="flex items-center gap-4 font-body text-text-light">
                <Building2 aria-hidden="true" className="size-10 shrink-0 text-brand-accent" />
                <div>
                  <p className="font-display text-2xl font-bold">One visit. Connected care.</p>
                  <p className="mt-2 text-base">Before, during and after.</p>
                </div>
              </div>
              <ol aria-label="Four APIs around the visit" className="grid grid-cols-2 gap-6">
                {[
                  { name: 'Verify', purpose: 'Before you book', icon: ShieldCheck },
                  { name: 'Messages', purpose: 'Once it is confirmed', icon: MessageSquare },
                  { name: 'Video', purpose: 'When you meet', icon: Video },
                  { name: 'Voice', purpose: 'After the visit', icon: PhoneCall },
                ].map(({ name, purpose, icon: Icon }) => (
                  <li
                    key={name}
                    className="flex flex-col gap-2 border-t border-text-light/30 pt-4 font-body text-text-light"
                  >
                    <Icon aria-hidden="true" className="mb-2 size-6 text-brand-accent" />
                    <p className="text-xl font-semibold">{name}</p>
                    <p className="text-base">{purpose}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <div className="mx-auto grid max-w-7xl items-start gap-section px-4 py-12 sm:px-10 sm:py-16 lg:grid-cols-4">
          <aside className="lg:sticky lg:top-8">
            <nav aria-label="In this story" className="flex flex-col gap-4">
              <p className="font-body text-sm font-semibold uppercase tracking-widest text-text-muted">
                In this story
              </p>
              <ul className="flex flex-col gap-3">
                <li>
                  <Link to="#the-whole-journey">The whole journey</Link>
                </li>
                {INTEGRATIONS.map(({ id, title }) => (
                  <li key={id}>
                    <Link to={`#${id}`}>{title.split(':')[0]}</Link>
                  </li>
                ))}
                <li>
                  <Link to="#owners">For property owners</Link>
                </li>
                <li>
                  <Link to="#under-the-surface">Under the surface</Link>
                </li>
                <li>
                  <Link to="#the-team">The team</Link>
                </li>
                <li>
                  <Link to="#explore-the-code">Explore the code</Link>
                </li>
              </ul>
            </nav>
          </aside>

          <div className="flex min-w-0 flex-col gap-16 lg:col-span-3">
            <section aria-labelledby="the-whole-journey" className="flex flex-col gap-6">
              <h2
                id="the-whole-journey"
                tabIndex={-1}
                className="scroll-mt-8 font-display text-2xl font-bold text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              >
                The whole journey
              </h2>
              <p className="max-w-2xl font-body text-lg leading-normal text-text-default">
                A listing is a starting point. Peephole connects a series of checks and
                conversations around it, so the visitor can see more, stay informed and raise a
                concern.
              </p>
              <Card className="flex flex-col gap-6">
                <h3 className="font-body text-lg font-semibold text-brand-dark">
                  From the first check to the follow-up
                </h3>
                <StoryFlow
                  label="The visitor journey"
                  steps={[
                    'Verify the phone',
                    'Book the visit',
                    'Receive the confirmation SMS',
                    'Join the live video visit',
                    'Answer the safety call',
                    'Alert the agency if money was requested',
                  ]}
                />
              </Card>
              <p className="max-w-2xl font-body text-base leading-normal text-text-muted">
                The browser handles the experience. Our server checks the rules, saves the records
                and calls Vonage. Delivery reports and call results come back through signed
                webhooks.
              </p>
            </section>

            {INTEGRATIONS.map(
              ({ id, api, icon: Icon, title, summary, paragraphs, steps, note, source, docs }) => (
                <section
                  key={id}
                  aria-labelledby={id}
                  className="flex flex-col gap-6 border-t border-border pt-10"
                >
                  <div className="flex items-center gap-3 font-body text-sm font-semibold uppercase tracking-widest text-brand-secondary">
                    <Icon aria-hidden="true" className="size-6 shrink-0 text-brand-primary" />
                    <p>{api}</p>
                  </div>
                  <h2
                    id={id}
                    tabIndex={-1}
                    className="scroll-mt-8 max-w-2xl font-display text-2xl font-bold text-balance text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                  >
                    {title}
                  </h2>
                  <p className="max-w-2xl font-body text-lg leading-normal text-brand-secondary">
                    {summary}
                  </p>
                  {paragraphs.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="max-w-2xl font-body text-base leading-relaxed text-text-default"
                    >
                      {paragraph}
                    </p>
                  ))}
                  <Card>
                    <StoryFlow label={`${title.split(':')[0]} flow`} steps={steps} />
                  </Card>
                  <div className="border-l-2 border-brand-primary pl-5">
                    <p className="max-w-2xl font-body text-base leading-relaxed text-text-muted">
                      {note}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-3">
                    <Link href={`${REPOSITORY_URL}/blob/dev/specs/${source}.md`}>
                      Read the {title.split(':')[0]} spec
                    </Link>
                    <Link href={docs}>Official {title.split(':')[0]} documentation</Link>
                  </div>
                </section>
              ),
            )}

            <section
              aria-labelledby="owners"
              className="flex flex-col gap-6 border-t border-border pt-10"
            >
              <h2
                id="owners"
                tabIndex={-1}
                className="scroll-mt-8 font-display text-2xl font-bold text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              >
                For property owners, too
              </h2>
              <p className="max-w-2xl font-body text-base leading-relaxed text-text-default">
                The same phone verification and messaging integrations support listing requests. The
                server saves a verified owner’s request as pending, schedules a receipt SMS and lets
                the agency approve or reject it. Approval publishes a property; either decision
                schedules an update for the owner.
              </p>
              <Card>
                <StoryFlow
                  label="The owner request flow on the server"
                  steps={[
                    'Verify the owner’s phone',
                    'Save the request and receipt SMS',
                    'Agency reviews the request',
                    'Save the decision and its SMS',
                  ]}
                />
              </Card>
              <p className="max-w-2xl font-body text-base leading-relaxed text-text-muted">
                The owner–agency video call is future work.
              </p>
            </section>

            <section aria-labelledby="under-the-surface" className="flex flex-col gap-6">
              <h2
                id="under-the-surface"
                tabIndex={-1}
                className="scroll-mt-8 font-display text-2xl font-bold text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              >
                Under the surface
              </h2>
              <Card variant="dark" className="flex flex-col gap-5">
                <LockKeyhole aria-hidden="true" className="size-8 text-brand-accent" />
                <h3 className="font-display text-xl font-bold">
                  The right work, in the right place.
                </h3>
                <ul className="flex flex-col gap-4 font-body text-base leading-relaxed">
                  <li>
                    Private keys and API secrets stay on the server. The browser receives the
                    information and token it needs to enter a video session.
                  </li>
                  <li>
                    Messages are saved before they are sent. Signed callbacks connect provider
                    events to our stored records.
                  </li>
                  <li>
                    Video travels between browsers and Vonage, rather than through Peephole’s
                    application server.
                  </li>
                  <li>
                    Automated tests replace provider calls with test doubles, so they do not send
                    SMS, create real sessions or place calls.
                  </li>
                </ul>
              </Card>
              <p className="max-w-2xl font-body text-base leading-relaxed text-text-default">
                These features help reduce risk and surface concerns. They do not guarantee that a
                listing is genuine or replace the agency’s review and the visitor’s judgment.
              </p>
            </section>

            <section
              aria-labelledby="the-team"
              className="flex flex-col gap-6 border-t border-border pt-10"
            >
              <h2
                id="the-team"
                tabIndex={-1}
                className="scroll-mt-8 font-display text-2xl font-bold text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              >
                The team
              </h2>
              <p className="max-w-2xl font-body text-base leading-relaxed text-text-default">
                Six developers from the FemCoders Club community built Peephole, from the first spec
                to the deployment, with every part reviewed and tested before it reached the demo.
                Thank you all for your work.
              </p>
              <TeamGrid />
            </section>

            <section
              aria-labelledby="explore-the-code"
              className="flex flex-col items-start gap-6 border-t border-border pt-10"
            >
              <h2
                id="explore-the-code"
                tabIndex={-1}
                className="scroll-mt-8 font-display text-2xl font-bold text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              >
                Explore the code
              </h2>
              <p className="max-w-2xl font-body text-base leading-relaxed text-text-default">
                Peephole is a <Link href={FEMCODERS_CLUB_URL}>FemCoders Club</Link> project built
                with Vonage. Follow the implementation, the decisions and the feature contracts in
                our public repository.
              </p>
              <ul className="grid w-full gap-6 md:grid-cols-3">
                {[
                  {
                    path: '/blob/dev/docs/vonage.md',
                    title: 'Vonage integration guide',
                    description: 'How each API is set up and called, and the credentials it needs.',
                    icon: BookOpen,
                  },
                  {
                    path: '/tree/dev/docs/architecture',
                    title: 'Architecture and Mermaid diagrams',
                    description: 'The services, the data and the flows between them.',
                    icon: Workflow,
                  },
                  {
                    path: '/blob/dev/docs/user-journeys.md',
                    title: 'Build status and user journeys',
                    description: 'What works today in each journey, step by step.',
                    icon: Route,
                  },
                ].map(({ path, title, description, icon: Icon }) => (
                  <li key={path}>
                    {/* The title's link covers the whole card, so the card is one link with one name */}
                    <Card className="relative flex h-full flex-col gap-3">
                      <span className="flex size-10 items-center justify-center rounded-pill bg-brand-primary/10">
                        <Icon aria-hidden="true" className="size-5 text-brand-primary" />
                      </span>
                      <h3 className="font-body text-lg font-semibold">
                        <Link
                          href={`${REPOSITORY_URL}${path}`}
                          className="after:absolute after:inset-0"
                        >
                          {title}
                        </Link>
                      </h3>
                      <p className="font-body text-base leading-relaxed text-text-default">
                        {description}
                      </p>
                      <p className="mt-auto inline-flex items-center gap-1 font-body text-sm text-text-muted">
                        On GitHub
                        <ArrowUpRight aria-hidden="true" className="size-3.5" />
                      </p>
                    </Card>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                <Link to="/properties" variant="button">
                  Explore Peephole
                </Link>
                <Link href={FEMCODERS_CLUB_GITHUB_URL} className="inline-flex items-center gap-1">
                  More FemCoders Club projects on GitHub
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </section>
          </div>
        </div>
      </article>
    </main>
  )
}

export default VonageStory
