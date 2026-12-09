import React from 'react'
import ReactDOM from 'react-dom/client'
// Sprint 8 (Fase 2): CSS do novo Design System oficial da Onda — fontes,
// tokens e classes de componentes (o-*/t-*). Só importado aqui: o Vite
// extrai-o para o <link> de dist/index.html no build do cliente, e
// scripts/prerender.mjs reutiliza esse mesmo index.html como molde para
// todas as rotas pré-renderizadas — não precisa de ser importado também
// em entry-server.jsx. Nenhuma página usa ainda classes/componentes do
// pacote: esta fase só disponibiliza o CSS, não aplica identidade nova.
import '@onda/design-system/styles.css'
import App from './App.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
