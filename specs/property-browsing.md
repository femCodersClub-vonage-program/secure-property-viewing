# Property browsing

- **Status:** Approved
- **Issue:** [#13](https://github.com/femCodersClub-vonage-program/secure-property-viewing/issues/13)
- **Journey:** journey A, steps 1 to 3 in [`docs/user-journeys.md`](../docs/user-journeys.md)

## Problem

People looking for an apartment arrive at Peephole wary of scams. The home page, the catalog and the property details are the first screens they see, and the first thing anyone sees in the demo. They have to make it easy to find a property and, at a glance, show why Peephole is safer: verified agencies, video visits and secure communication.

## User stories

- As a visitor, I want to understand what Peephole offers as soon as I arrive, so that I can decide whether to trust it
- As a visitor, I want to filter by rent or sale and see the properties on a map of Barcelona, so that I only see what interests me and know where it is
- As a visitor, I want to see the details and photos of a property, so that I can decide whether to request a visit
- As an owner, I want a clear way to list my property from the home page, so that I can start journey B

## Acceptance criteria

Home page (A1):

- [ ] It shows the headline, a link to the catalog, an entry point to "List my property" and the three trust points: verified agencies, video visits and secure communication
- [ ] It shows up to four properties from `GET /api/properties`, the first two rentals and the first two sales with a photo, with links to the catalog for rent, for sale and complete. Its loading, empty and error states never hide the rest of the page
- [ ] It explains the visit in four steps, each with the scam it stops: choosing a property, verifying the phone, the video visit and the [post-visit call](post-visit-call.md)
- [ ] A section for owners repeats the entry point to "List my property"

Catalog (A2):

- [ ] It lists the active properties from `GET /api/properties`, each card with photo, title, neighborhood, price, bedrooms, size and the verified agency badge
- [ ] The visitor can filter by all, rent or sale, and the filter is kept in the URL so a filtered catalog can be shared
- [ ] The filters and the number of properties found stay on screen while the visitor scrolls
- [ ] It shows 8 properties, and "Show more" adds 8 more each time. The map always has them all
- [ ] A map of Barcelona shows one pin per property with coordinates. Selecting a pin shows the title and price, with a link to the details. From `lg` up the map is next to the list. Below `lg`, a "List" and a "Map" button show one or the other, with the list by default, and the chosen view is kept when the filter changes
- [ ] It shows a loading state, an empty state with a way to clear the filters, and an error state with a way to try again

Property details (A3):

- [ ] It shows the photo gallery, title, price, neighborhood, bedrooms, size, floor, description, the verified agency badge and whether video visits are available
- [ ] "Request a video visit" leads to journey A step 4. A property without video visits says so instead
- [ ] It reminds the visitor never to pay anything before signing a contract
- [ ] A property that does not exist shows a not found page with a way back to the catalog

All three screens:

- [ ] Motion on scroll is decorative, stops with `prefers-reduced-motion` and never hides content in a browser without it
- [ ] A header, the same on every public page except the video room, links to the home page, the catalog, the "How it works" section and the agency sign-in, and marks the current page
- [ ] A footer, on the same pages, says that the properties and the agency are fictional, repeats the main links, adds "List my property" and links the team to LinkedIn
- [ ] A "Back to top" button, on the same pages, appears once the visitor has scrolled a whole screen
- [ ] A link opens the next page at the top, and "How it works" opens the home page at that section
- [ ] They use only design system components and tokens
- [ ] They work with the keyboard alone, at 320 px wide and at 200% zoom
- [ ] Every photo has the alternative text from the API, and gallery controls have accessible names and support keyboard use with visible focus
- [ ] Prices and sizes are formatted for Spain, such as `950 €/month` and `70 m²`
- [ ] Tests find elements by role and accessible name

## Out of scope

- Cities other than Barcelona, and searching by location
- Favorites and sharing buttons
- Sorting the catalog

## Technical plan

### Data

No new tables: `property` and `property_image` from the [data model](data-model-and-api-contract.md).

### API

`GET /api/properties?operation=RENT`

```json
[
  {
    "id": 7,
    "title": "Apartment in Gràcia",
    "operation": "RENT",
    "priceEuros": 950,
    "area": "Gràcia",
    "bedrooms": 2,
    "sizeM2": 70,
    "latitude": 41.4036,
    "longitude": 2.1566,
    "coverImage": { "url": "https://...", "altText": "Bright living room with a balcony" },
    "agency": { "name": "...", "verified": true }
  }
]
```

The filter is optional. `agency.verified`, in both endpoints, and `videoVisitAvailable`, in the details, come from the `agency` and `property` tables in the data model. In the MVP every property belongs to the verified demo agency, so the badge always shows. An unknown `operation` returns `400 VALIDATION_FAILED`. A property approved from a listing request has no coordinates or photos: `latitude` and `longitude` are `null`, so it has no pin, and `coverImage` is `null`, so the client shows a generic image.

`GET /api/properties/{id}`

```json
{
  "id": 7,
  "title": "Apartment in Gràcia",
  "operation": "RENT",
  "propertyType": "APARTMENT",
  "priceEuros": 950,
  "area": "Gràcia",
  "bedrooms": 2,
  "sizeM2": 70,
  "floor": 2,
  "description": "...",
  "videoVisitAvailable": true,
  "agency": { "name": "...", "verified": true },
  "images": [{ "url": "https://...", "altText": "..." }]
}
```

A property that does not exist or is not active returns `404 NOT_FOUND`.

### Vonage

None.

### Client

- A `public-site` feature with the header, the footer and the sections of the home page that have no data
- Pages in `src/pages/` for the home page, the catalog and the details, registered in `routes.tsx`
- A `property-browsing` feature with its `api.ts`, types and components, following the folder rules in `client/AGENTS.md`
- The map uses `leaflet` with OpenStreetMap tiles, in issue #30. Coordinates are approximate, at neighborhood level, because the full address is only shown after booking a visit
