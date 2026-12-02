import { List, Map as MapIcon } from 'lucide-react'
import { useEffect, useRef, useState, type FocusEvent } from 'react'
import { useSearchParams } from 'react-router'
import { Alert, Button, ParallaxImage } from '../components/ui'
import {
  PropertyList,
  PropertyMap,
  getProperties,
  type Operation,
  type PropertySummary,
} from '../features/property-browsing'
import { ApiError } from '../lib/http'

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: PropertySummary[] }

const OPERATIONS: { label: string; value: Operation | undefined }[] = [
  { label: 'All', value: undefined },
  { label: 'Rent', value: 'RENT' },
  { label: 'Sale', value: 'SALE' },
]

const VIEWS = [
  { label: 'List', value: 'list', Icon: List },
  { label: 'Map', value: 'map', Icon: MapIcon },
] as const

type View = (typeof VIEWS)[number]['value']

function parseOperation(value: string | null): Operation | undefined {
  if (value === 'RENT' || value === 'SALE') return value
  return undefined
}

function CatalogPage() {
  useEffect(() => {
    document.title = 'Properties in Barcelona — Peephole'
  }, [])

  const [searchParams, setSearchParams] = useSearchParams()
  const operation = parseOperation(searchParams.get('operation'))
  const [state, setState] = useState<State>({ status: 'loading' })
  const [retryCount, setRetryCount] = useState(0)
  const [view, setView] = useState<View>('list')
  const filterBarRef = useRef<HTMLDivElement>(null)
  const mapWrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setState({ status: 'loading' })
    const controller = new AbortController()
    getProperties(operation, controller.signal)
      .then((data) => setState({ status: 'success', data }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        const message =
          error instanceof ApiError ? error.message : 'Something went wrong. Please try again.'
        setState({ status: 'error', message })
      })
    return () => controller.abort()
  }, [operation, retryCount])

  function setOperation(op: Operation | undefined) {
    setSearchParams(op ? { operation: op } : {})
  }

  const properties = state.status === 'success' ? state.data : []

  // Below `lg` the sticky filter bar can cover a focused pin, so the map moves right under it
  function keepMapClearOfFilters({ target }: FocusEvent) {
    if (!(target instanceof Element) || !target.matches(':focus-visible')) return
    if (typeof window.matchMedia !== 'function') return
    if (window.matchMedia('(min-width: 64rem)').matches) return
    const bar = filterBarRef.current
    const map = mapWrapperRef.current
    if (!bar || !map) return
    const { top, bottom } = map.getBoundingClientRect()
    if (top < bar.offsetHeight || bottom > window.innerHeight) {
      window.scrollBy({ top: top - bar.offsetHeight, behavior: 'instant' })
    }
  }

  return (
    <main>
      <section aria-labelledby="catalog-heading" className="relative bg-brand-dark">
        <ParallaxImage src="/properties/property-19-cover.webp" />
        {/* Keeps the white text above 9:1 over any part of the photo */}
        <div className="absolute inset-0 bg-brand-dark/85" />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-10 flex flex-col gap-3 sm:px-10 sm:py-14">
          <h1
            id="catalog-heading"
            className="font-display text-3xl font-bold text-text-light text-balance sm:text-4xl"
          >
            Properties in Barcelona
          </h1>
          <p className="font-body text-lg text-text-light/90">
            For rent and for sale, from verified agencies.
          </p>
        </div>
      </section>

      <div
        ref={filterBarRef}
        className="sticky top-0 z-10 bg-surface-page border-b border-border py-4"
      >
        <div className="mx-auto w-full max-w-7xl px-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 sm:px-10">
          <div role="group" aria-label="Filter by operation" className="flex gap-2 flex-wrap">
            {OPERATIONS.map(({ label, value }) => (
              <Button
                key={label}
                variant={operation === value ? 'primary' : 'secondary'}
                aria-pressed={operation === value}
                onClick={() => setOperation(value)}
              >
                {label}
              </Button>
            ))}
          </div>

          <div className="flex grow flex-wrap items-center justify-between gap-x-4 gap-y-2 lg:grow-0">
            <p className="font-body text-sm text-text-muted" aria-live="polite" aria-atomic="true">
              {state.status === 'success' && state.data.length === 0
                ? 'No properties found.'
                : state.status === 'success'
                  ? `${state.data.length} ${state.data.length === 1 ? 'property' : 'properties'} found.`
                  : ''}
            </p>

            {properties.length > 0 && (
              <div role="group" aria-label="View" className="flex gap-2 lg:hidden">
                {VIEWS.map(({ label, value, Icon }) => (
                  <Button
                    key={value}
                    variant={view === value ? 'primary' : 'secondary'}
                    aria-pressed={view === value}
                    onClick={() => setView(value)}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {label}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 flex flex-col gap-section sm:px-10">
        {state.status === 'loading' && (
          <p className="font-body text-text-muted" aria-live="polite">
            Loading properties…
          </p>
        )}

        {state.status === 'error' && (
          <div className="flex flex-col gap-4 items-start">
            <Alert variant="error">{state.message}</Alert>
            <Button onClick={() => setRetryCount((c) => c + 1)}>Try again</Button>
          </div>
        )}

        {state.status === 'success' && state.data.length === 0 && (
          <div className="flex flex-col gap-4 items-start">
            <p className="font-body text-text-default">No properties match the current filter.</p>
            <Button variant="secondary" onClick={() => setOperation(undefined)}>
              Clear filter
            </Button>
          </div>
        )}

        {state.status === 'success' && state.data.length > 0 && (
          <div className="flex flex-col lg:flex-row lg:items-start gap-6">
            <div className={view === 'list' ? 'contents' : 'hidden lg:contents'}>
              <PropertyList key={operation ?? 'ALL'} properties={properties} />
            </div>

            {/* isolate keeps Leaflet's layers under the sticky filter bar */}
            <div
              ref={mapWrapperRef}
              onFocus={keepMapClearOfFilters}
              className={[
                'isolate lg:sticky lg:top-24 lg:block lg:flex-1',
                view === 'map' ? 'block' : 'hidden',
              ].join(' ')}
            >
              <PropertyMap properties={properties} className="h-[65svh] lg:h-[calc(100vh-7rem)]" />
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

export default CatalogPage
