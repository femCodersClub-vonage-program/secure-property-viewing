import { ArrowUpRight, Pause, Play } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button, Card, Link } from '../../../components/ui'
import { TEAM } from '../content'

type Person = (typeof TEAM)[number]

const SWAP_EVERY_MS = 6000
const SWAP_DURATION_MS = 1600

function shuffled(people: readonly Person[]): Person[] {
  const copy = [...people]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function swapTwo(people: Person[]): Person[] {
  const first = Math.floor(Math.random() * people.length)
  const second = (first + 1 + Math.floor(Math.random() * (people.length - 1))) % people.length
  const copy = [...people]
  ;[copy[first], copy[second]] = [copy[second], copy[first]]
  return copy
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

function prefersReducedMotion() {
  return window.matchMedia?.(REDUCED_MOTION).matches ?? false
}

// Nobody is always first or last: a new order on every visit, and two people slowly trade places
// every few seconds. It stops while the pointer or the focus is on the team, and on request (WCAG 2.2.2)
function TeamGrid() {
  const [people, setPeople] = useState(() => shuffled(TEAM))
  const [paused, setPaused] = useState(false)
  // Two flags: the mouse leaving must not restart the swaps while the keyboard focus is still on a card
  const [hovered, setHovered] = useState(false)
  const [focusInside, setFocusInside] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion)
  const items = useRef(new Map<string, HTMLLIElement>())
  const before = useRef(new Map<string, DOMRect>())

  useEffect(() => {
    const query = window.matchMedia?.(REDUCED_MOTION)
    if (query?.addEventListener === undefined) {
      return
    }
    const update = () => setReducedMotion(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (reducedMotion || paused || hovered || focusInside) {
      return
    }
    const timer = window.setInterval(() => {
      before.current = new Map(
        [...items.current].map(([key, item]) => [key, item.getBoundingClientRect()]),
      )
      setPeople(swapTwo)
    }, SWAP_EVERY_MS)
    return () => window.clearInterval(timer)
  }, [reducedMotion, paused, hovered, focusInside])

  // Each card starts where it was and glides to its new place, so the swap is never a jump
  useLayoutEffect(() => {
    for (const [key, item] of items.current) {
      const from = before.current.get(key)
      if (from === undefined || typeof item.animate !== 'function') {
        continue
      }
      const to = item.getBoundingClientRect()
      const dx = from.left - to.left
      const dy = from.top - to.top
      if (dx !== 0 || dy !== 0) {
        item.animate(
          [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }],
          { duration: SWAP_DURATION_MS, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' },
        )
      }
    }
    before.current.clear()
  }, [people])

  return (
    <div className="flex flex-col gap-4">
      {!reducedMotion && (
        <Button variant="link" className="self-start" onClick={() => setPaused((value) => !value)}>
          {paused ? (
            <Play aria-hidden="true" className="size-4" />
          ) : (
            <Pause aria-hidden="true" className="size-4" />
          )}
          {paused ? 'Move the team cards again' : 'Stop moving the team cards'}
        </Button>
      )}
      <ul
        className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocusInside(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setFocusInside(false)
          }
        }}
      >
        {people.map((person) => (
          <li
            key={person.href}
            ref={(item) => {
              if (item === null) {
                items.current.delete(person.href)
              } else {
                items.current.set(person.href, item)
              }
            }}
          >
            <Card className="flex h-full flex-col gap-3">
              <div className="flex items-center gap-4">
                {/* The name sits right beside it, so the photo adds nothing to read */}
                <img
                  src={person.photo}
                  alt=""
                  width={72}
                  height={72}
                  className="size-18 shrink-0 rounded-pill object-cover ring-3 ring-brand-primary/10"
                />
                <div className="flex min-w-0 flex-col items-start gap-1.5">
                  <h3 className="font-body text-lg font-semibold">
                    <Link href={person.href} className="inline-flex items-center gap-1">
                      {person.name}
                      <span className="sr-only">, LinkedIn profile</span>
                      <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
                    </Link>
                  </h3>
                  <span className="rounded-pill bg-brand-primary/10 px-2.5 py-0.5 font-body text-sm text-brand-primary">
                    {person.role}
                  </span>
                </div>
              </div>
              <p className="font-body text-base leading-relaxed text-text-default">
                {person.built}
              </p>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default TeamGrid
