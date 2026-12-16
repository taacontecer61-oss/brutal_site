import { Outlet, ScrollRestoration } from 'react-router-dom'
import { BreakingTicker } from './BreakingTicker'
import { MainHeader } from './MainHeader'
import { MainNavigation } from './MainNavigation'
import { SiteFooter } from './SiteFooter'
import { UtilityBar } from './UtilityBar'
import { DemoNotice } from '@/components/common/DemoNotice'
import { ConsentNotice } from '@/components/consent/ConsentNotice'
import { ConsentProvider } from '@/lib/consent/ConsentContext'

export function SiteLayout() {
  return (
    <ConsentProvider>
      <a href="#conteudo-principal" className="skip-link">
        Saltar para o conteúdo
      </a>
      <UtilityBar />
      <MainHeader />
      <MainNavigation />
      <BreakingTicker />
      <main id="conteudo-principal">
        <DemoNotice />
        <Outlet />
      </main>
      <SiteFooter />
      <ConsentNotice />
      <ScrollRestoration />
    </ConsentProvider>
  )
}
