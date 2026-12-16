import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { SiteLayout } from '@/components/layout/SiteLayout'
import { LoadingPage } from '@/components/skeleton/Skeleton'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'

const ContentSlugPage = lazy(() =>
  import('@/pages/ContentSlugPage').then((m) => ({ default: m.ContentSlugPage })),
)
const SearchPage = lazy(() =>
  import('@/pages/SearchPage').then((m) => ({ default: m.SearchPage })),
)
const ArchivePage = lazy(() =>
  import('@/pages/ArchivePage').then((m) => ({ default: m.ArchivePage })),
)
const VideosPage = lazy(() =>
  import('@/pages/VideosPage').then((m) => ({ default: m.VideosPage })),
)
const VideoDetailPage = lazy(() =>
  import('@/pages/VideoDetailPage').then((m) => ({ default: m.VideoDetailPage })),
)
const GalleriesPage = lazy(() =>
  import('@/pages/GalleriesPage').then((m) => ({ default: m.GalleriesPage })),
)
const GalleryDetailPage = lazy(() =>
  import('@/pages/GalleryDetailPage').then((m) => ({ default: m.GalleryDetailPage })),
)
const LivePage = lazy(() =>
  import('@/pages/LivePage').then((m) => ({ default: m.LivePage })),
)
const LiveDetailPage = lazy(() =>
  import('@/pages/LiveDetailPage').then((m) => ({ default: m.LiveDetailPage })),
)
const AboutPage = lazy(() =>
  import('@/pages/institutional/AboutPage').then((m) => ({ default: m.AboutPage })),
)
const ContactPage = lazy(() =>
  import('@/pages/institutional/ContactPage').then((m) => ({ default: m.ContactPage })),
)
const OpinionPage = lazy(() =>
  import('@/pages/institutional/OpinionPage').then((m) => ({ default: m.OpinionPage })),
)
const AdvertisingPage = lazy(() =>
  import('@/pages/institutional/AdvertisingPage').then((m) => ({
    default: m.AdvertisingPage,
  })),
)
const TermsPage = lazy(() =>
  import('@/pages/institutional/TermsPage').then((m) => ({ default: m.TermsPage })),
)
const PrivacyPage = lazy(() =>
  import('@/pages/institutional/PrivacyPage').then((m) => ({ default: m.PrivacyPage })),
)
const CookiesPage = lazy(() =>
  import('@/pages/institutional/CookiesPage').then((m) => ({ default: m.CookiesPage })),
)

function Lazy({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={<LoadingPage label="A carregar a página" />}
    >
      {children}
    </Suspense>
  )
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <SiteLayout />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'pesquisa',
        element: (
          <Lazy>
            <SearchPage />
          </Lazy>
        ),
      },
      {
        path: 'arquivo',
        element: (
          <Lazy>
            <ArchivePage />
          </Lazy>
        ),
      },
      {
        path: 'videos',
        element: (
          <Lazy>
            <VideosPage />
          </Lazy>
        ),
      },
      {
        path: 'videos/:slug',
        element: (
          <Lazy>
            <VideoDetailPage />
          </Lazy>
        ),
      },
      {
        path: 'galeria',
        element: (
          <Lazy>
            <GalleriesPage />
          </Lazy>
        ),
      },
      {
        path: 'galeria/:slug',
        element: (
          <Lazy>
            <GalleryDetailPage />
          </Lazy>
        ),
      },
      {
        path: 'em-direto',
        element: (
          <Lazy>
            <LivePage />
          </Lazy>
        ),
      },
      {
        path: 'em-direto/:slug',
        element: (
          <Lazy>
            <LiveDetailPage />
          </Lazy>
        ),
      },
      {
        path: 'sobre-nos',
        element: (
          <Lazy>
            <AboutPage />
          </Lazy>
        ),
      },
      {
        path: 'contactos',
        element: (
          <Lazy>
            <ContactPage />
          </Lazy>
        ),
      },
      {
        path: 'opiniao',
        element: (
          <Lazy>
            <OpinionPage />
          </Lazy>
        ),
      },
      {
        path: 'publicidade',
        element: (
          <Lazy>
            <AdvertisingPage />
          </Lazy>
        ),
      },
      {
        path: 'termos-e-condicoes',
        element: (
          <Lazy>
            <TermsPage />
          </Lazy>
        ),
      },
      {
        path: 'politica-de-privacidade',
        element: (
          <Lazy>
            <PrivacyPage />
          </Lazy>
        ),
      },
      {
        path: 'politica-de-cookies',
        element: (
          <Lazy>
            <CookiesPage />
          </Lazy>
        ),
      },
      {
        path: ':slug',
        element: (
          <Lazy>
            <ContentSlugPage />
          </Lazy>
        ),
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
])
