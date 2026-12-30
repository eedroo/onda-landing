import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { LanguageProvider } from './i18n/LanguageProvider.jsx'
import { initAnalytics, trackPageview } from './analytics.js'
import { detectLangFromPath } from './i18n/LanguageProvider.jsx'
import Home from './pages/Home.jsx'
import Contacto from './pages/Contacto.jsx'
import Software from './pages/Software.jsx'
import Websites from './pages/Websites.jsx'
import Automacao from './pages/Automacao.jsx'
import Solucoes from './pages/Solucoes.jsx'
import Sobre from './pages/Sobre.jsx'
import Creative from './pages/Creative.jsx'
import Projetos from './pages/Projetos.jsx'
import CaseStudy from './pages/CaseStudy.jsx'
import { cases, pathFor } from './routes.js'
import Insights from './pages/Insights.jsx'
import InsightArticle from './pages/InsightArticle.jsx'
import SoftwareGestao from './pages/SoftwareGestao.jsx'
import Privacidade from './pages/Privacidade.jsx'
import NotFound from './pages/NotFound.jsx'
import PageTransition from './components/PageTransition.jsx'

function PageviewTracker() {
  const { pathname } = useLocation()
  useEffect(() => {
    trackPageview(pathname, detectLangFromPath(pathname))
  }, [pathname])
  return null
}

export default function App() {
  useEffect(() => {
    initAnalytics()
  }, [])

  return (
    <BrowserRouter>
      <LanguageProvider>
        <PageviewTracker />
        <PageTransition />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/en" element={<Home />} />
          <Route path="/en/" element={<Home />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/en/contact" element={<Contacto />} />
          <Route path="/software" element={<Software />} />
          <Route path="/en/software" element={<Software />} />
          <Route path="/websites" element={<Websites />} />
          <Route path="/en/websites" element={<Websites />} />
          <Route path="/automacao-ia" element={<Automacao />} />
          <Route path="/en/automation-ai" element={<Automacao />} />
          <Route path="/solucoes" element={<Solucoes />} />
          <Route path="/en/solutions" element={<Solucoes />} />
          <Route path="/sobre" element={<Sobre />} />
          <Route path="/en/about" element={<Sobre />} />
          <Route path="/creative" element={<Creative />} />
          <Route path="/en/creative" element={<Creative />} />
          <Route path="/projetos" element={<Projetos />} />
          <Route path="/en/projects" element={<Projetos />} />
          {cases.flatMap((c) => [pathFor(c.routeKey, 'pt'), pathFor(c.routeKey, 'en')].map((path) => (
            <Route key={path} path={path} element={<CaseStudy {...c} />} />
          )))}
          <Route path="/insights" element={<Insights />} />
          <Route path="/en/insights" element={<Insights />} />
          <Route path="/insights/crescimento-empresarial" element={<InsightArticle articleKey="crescimentoEmpresarial" routeKey="insight-crescimento" />} />
          <Route path="/en/insights/business-growth" element={<InsightArticle articleKey="crescimentoEmpresarial" routeKey="insight-crescimento" />} />
          <Route path="/insights/sinais-sistema-gestao" element={<InsightArticle articleKey="sinaisSistemaGestao" routeKey="insight-sinais" />} />
          <Route path="/en/insights/signs-management-system" element={<InsightArticle articleKey="sinaisSistemaGestao" routeKey="insight-sinais" />} />
          <Route path="/insights/software-personalizado-vs-pronto" element={<InsightArticle articleKey="comparacaoSoftware" routeKey="insight-comparacao" />} />
          <Route path="/en/insights/custom-vs-off-the-shelf-software" element={<InsightArticle articleKey="comparacaoSoftware" routeKey="insight-comparacao" />} />
          <Route path="/solucoes/software-gestao" element={<SoftwareGestao />} />
          <Route path="/en/solutions/management-software" element={<SoftwareGestao />} />
          <Route path="/privacidade" element={<Privacidade />} />
          <Route path="/en/privacy" element={<Privacidade />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </LanguageProvider>
      <Analytics />
    </BrowserRouter>
  )
}
