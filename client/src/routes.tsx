import type { RouteObject } from 'react-router'
import CatalogPage from './pages/CatalogPage'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import PropertyDetailsPage from './pages/PropertyDetailsPage'
import { AgencyLayout, RequireAgencySession } from './features/agency-dashboard'
import { PublicLayout } from './features/public-site'
import AgencyCalendarPage from './pages/AgencyCalendarPage'
import AgencyDashboardPage from './pages/AgencyDashboardPage'
import AgencyListingRequestPage from './pages/AgencyListingRequestPage'
import AgencyListingRequestsPage from './pages/AgencyListingRequestsPage'
import AgencyMessagesPage from './pages/AgencyMessagesPage'
import AgencyPlaceholderPage from './pages/AgencyPlaceholderPage'
import AgencySignInPage from './pages/AgencySignInPage'
import AgencyVideoRoomPage from './pages/AgencyVideoRoomPage'
import VerificationReturnPage from './pages/VerificationReturnPage'
import VideoRoomPage from './pages/VideoRoomPage'
import VisitCalendarPage from './pages/VisitCalendarPage'
import VisitConfirmationPage from './pages/VisitConfirmationPage'
import OwnerListingFormPage from './pages/OwnerListingFormPage'
import {
  LIST_PROPERTY_PATH,
  LISTING_FORM_PATH,
  LISTING_SUBMITTED_PATH,
} from './features/owner-listing'
import ListingSubmittedPage from './pages/ListingSubmittedPage'
import ListPropertyPage from './pages/ListPropertyPage'
import VonageStoryPage from './pages/VonageStoryPage'
import { VONAGE_STORY_PATH } from './features/vonage-story'

export const routes: RouteObject[] = [
  {
    // No path: the header and the footer of every public page, except the video room
    element: <PublicLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: VONAGE_STORY_PATH, element: <VonageStoryPage /> },
      { path: '/properties', element: <CatalogPage /> },
      { path: '/properties/:id', element: <PropertyDetailsPage /> },
      { path: '/properties/:id/visit', element: <VisitCalendarPage /> },
      { path: '/visits/:id/confirmation', element: <VisitConfirmationPage /> },
      // Where the mobile operator sends the person back after the silent check
      { path: '/verification/return', element: <VerificationReturnPage /> },
      { path: LIST_PROPERTY_PATH, element: <ListPropertyPage /> },
      { path: LISTING_FORM_PATH, element: <OwnerListingFormPage /> },
      { path: LISTING_SUBMITTED_PATH, element: <ListingSubmittedPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  // Outside PublicLayout on purpose: the call needs the whole screen
  { path: '/visits/room', element: <VideoRoomPage /> },
  // The only agency page open to a signed-out agent
  { path: '/agency/sign-in', element: <AgencySignInPage /> },
  {
    // No path: it only checks the session before any agency page, including the video room
    element: <RequireAgencySession />,
    children: [
      // Outside AgencyLayout on purpose: the call needs the whole screen
      { path: '/agency/visits/:id/room', element: <AgencyVideoRoomPage /> },
      {
        path: '/agency',
        element: <AgencyLayout />,
        children: [
          { index: true, element: <AgencyDashboardPage /> },
          { path: 'properties', element: <AgencyPlaceholderPage title="Properties" /> },
          { path: 'listing-requests', element: <AgencyListingRequestsPage /> },
          { path: 'listing-requests/:id', element: <AgencyListingRequestPage /> },
          { path: 'calendar', element: <AgencyCalendarPage /> },
          { path: 'messages', element: <AgencyMessagesPage /> },
          { path: 'profile', element: <AgencyPlaceholderPage title="Profile" /> },
        ],
      },
    ],
  },
]
