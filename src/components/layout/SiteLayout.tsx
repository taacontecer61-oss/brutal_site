import { Outlet, ScrollRestoration } from 'react-router-dom'
import { MainHeader } from './MainHeader'
import { MainNavigation } from './MainNavigation'
import { SiteFooter } from './SiteFooter'
import { UtilityBar } from './UtilityBar'
import { ConsentNotice } from '@/components/consent/ConsentNotice'
import { ConsentProvider } from '@/lib/consent/ConsentContext'
import { AdsProvider } from '@/lib/ads/AdsContext'

export function SiteLayout() {
  return (
    <ConsentProvider>
      <AdsProvider>
        <a href="#conteudo-principal" className="skip-link">
          Saltar para o conteúdo
        </a>
        <UtilityBar />
        <MainHeader />
        <MainNavigation />
        <main id="conteudo-principal">
          <Outlet />
        </main>
        <SiteFooter />
        <ConsentNotice />
        <ScrollRestoration />
      </AdsProvider>
    </ConsentProvider>
  )
}
