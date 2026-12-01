import { Link } from '../../../components/ui'
import type { AgencyMessage } from '../types'

// A request links to its details in D3, where its owner's phone is. Visits have no details screen
// in the dashboard, so they are text
function MessageRelatedTo({ message }: { message: AgencyMessage }) {
  if (message.listingRequestId !== null) {
    return (
      <Link to={`/agency/listing-requests/${message.listingRequestId}`}>
        {`Listing request ${message.listingRequestId}`}
      </Link>
    )
  }
  return <span>{`Visit ${message.visitId}`}</span>
}

export default MessageRelatedTo
