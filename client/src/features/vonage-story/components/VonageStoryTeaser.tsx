import { MessageSquare, PhoneCall, ShieldCheck, Video } from 'lucide-react'
import { Link } from '../../../components/ui'
import { VONAGE_STORY_PATH } from '../content'

function VonageStoryTeaser() {
  return (
    <section aria-labelledby="vonage-story-heading" className="bg-brand-dark px-4 py-16 sm:px-10">
      <div className="mx-auto grid max-w-7xl items-center gap-section lg:grid-cols-2">
        <div className="flex max-w-xl flex-col items-start gap-5">
          <p className="font-body text-sm font-semibold uppercase tracking-widest text-text-light">
            Built with Vonage
          </p>
          <h2
            id="vonage-story-heading"
            className="font-display text-3xl font-bold text-balance text-text-light"
          >
            A safer visit. Four APIs working together.
          </h2>
          <p className="font-body text-lg leading-normal text-text-light">
            From the first phone check to the call after the visit, discover the technology behind
            Peephole.
          </p>
          <Link to={VONAGE_STORY_PATH} variant="outline-on-dark">
            Explore the integrations
          </Link>
        </div>
        <ul
          aria-label="Vonage APIs in Peephole"
          className="grid grid-cols-2 gap-6 border-t border-text-light/30 pt-6 lg:border-t-0 lg:border-l lg:pl-10 lg:pt-0"
        >
          {[
            { name: 'Verify', description: 'Check the phone', icon: ShieldCheck },
            { name: 'Video', description: 'See it live', icon: Video },
            { name: 'Messages', description: 'Keep people informed', icon: MessageSquare },
            { name: 'Voice', description: 'Ask the safety question', icon: PhoneCall },
          ].map(({ name, description, icon: Icon }) => (
            <li key={name} className="flex flex-col gap-2 font-body text-text-light">
              <Icon aria-hidden="true" className="mb-1 size-7 text-brand-accent" />
              <p className="text-xl font-semibold">{name}</p>
              <p className="text-base">{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default VonageStoryTeaser
