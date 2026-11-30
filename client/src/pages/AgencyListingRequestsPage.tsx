import { ListingRequests } from '../features/agency-dashboard'

// D2: listing requests, from GET /api/agency/listing-requests
function AgencyListingRequestsPage() {
  return (
    <>
      <title>Listing requests · Peephole</title>
      <ListingRequests />
    </>
  )
}

export default AgencyListingRequestsPage
