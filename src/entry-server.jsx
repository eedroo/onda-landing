import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import { Routes, Route } from 'react-router-dom'
import { LanguageProvider } from './i18n/LanguageProvider.jsx'
import Home from './pages/Home.jsx'
import Contacto from './pages/Contacto.jsx'
import Software from './pages/Software.jsx'
import Websites from './pages/Websites.jsx'
import Automacao from './pages/Automacao.jsx'
import Solucoes from './pages/Solucoes.jsx'
import Sobre from './pages/Sobre.jsx'
import Creative from './pages/Creative.jsx'
import NotFound from './pages/NotFound.jsx'

// Mesma árvore de rotas do App.jsx (sem BrowserRouter — aqui usamos
// StaticRouter, próprio para renderToString). Mantém-se deliberadamente
// idêntica à do cliente: é a mesma fonte de verdade sobre que path mostra
// o quê, só muda o tipo de Router por fora.
export function renderApp(pathname) {
  return renderToString(
    <StaticRouter location={pathname}>
      <LanguageProvider>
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
          <Route path="*" element={<NotFound />} />
        </Routes>
      </LanguageProvider>
    </StaticRouter>
  )
}
