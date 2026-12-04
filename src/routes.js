// Fonte única de verdade para a arquitetura de rotas da Onda.
//
// `enabled: true`  -> tem conteúdo real hoje, entra na navegação pública,
//                     no sitemap.xml e é pré-renderizada no build.
// `enabled: false` -> reservado para o Sprint 2. Fica documentado aqui para
//                     não reinventar a estrutura depois, mas NÃO aparece em
//                     nenhuma navegação, menu, sitemap ou link público, e
//                     não é montado no router.
//
// `labelKey` referencia uma chave nos dicionários de i18n (src/i18n/*.json).

export const routes = [
  { key: 'home', path: '/', labelKey: 'nav.home', enabled: true },
  { key: 'agendar', path: '/agendar', labelKey: 'nav.agendar', enabled: true, inNav: false },

  // Sprint 2 — páginas comerciais. Estrutura revista: /solucoes é a página
  // hub (visão geral), as 3 ofertas vivem em rotas de topo (venda direta),
  // software-gestao fica aninhada sob /solucoes (conteúdo de consideração,
  // não comercial — ver proposta do Sprint 2 para a distinção).
  { key: 'contacto', path: '/contacto', labelKey: 'nav.contacto', enabled: true },
  { key: 'sobre', path: '/sobre', labelKey: 'nav.sobre', enabled: false },
  { key: 'solutions', path: '/solucoes', labelKey: 'nav.solutions', enabled: false },
  { key: 'websites', path: '/websites', labelKey: 'nav.websites', enabled: false },
  { key: 'software', path: '/software', labelKey: 'nav.software', enabled: false },
  { key: 'automacao-ia', path: '/automacao-ia', labelKey: 'nav.automacaoIa', enabled: false },
  { key: 'software-gestao', path: '/solucoes/software-gestao', labelKey: 'nav.softwareGestao', enabled: false },
  { key: 'projetos', path: '/projetos', labelKey: 'nav.projetos', enabled: false },
  { key: 'projeto-hedro-casa', path: '/projetos/hedro-casa', labelKey: 'nav.projetoHedroCasa', enabled: false },
  { key: 'projeto-diego', path: '/projetos/diego', labelKey: 'nav.projetoDiego', enabled: false },
  { key: 'insights', path: '/insights', labelKey: 'nav.insights', enabled: false },
  { key: 'creative', path: '/creative', labelKey: 'nav.creative', enabled: false },
]

// Versão em inglês de cada path (prefixo /en). Gerado automaticamente a
// partir do mesmo array acima — nunca duplicar a lista de rotas à mão.
const EN_PREFIX = '/en'

export function toEnPath(ptPath) {
  if (ptPath === '/') return EN_PREFIX + '/'
  return EN_PREFIX + ptPath
}

export function toPtPath(enPath) {
  if (enPath === EN_PREFIX || enPath === EN_PREFIX + '/') return '/'
  return enPath.startsWith(EN_PREFIX) ? enPath.slice(EN_PREFIX.length) : enPath
}

// Dado o pathname atual (de qualquer idioma), devolve o path equivalente no
// outro idioma. Usado pelo LanguageSwitcher. Se a rota não tiver uma versão
// publicada no idioma de destino, cai em segurança para a home desse idioma.
export function equivalentPathInOtherLang(pathname) {
  const isEn = pathname === EN_PREFIX || pathname.startsWith(EN_PREFIX + '/')
  if (isEn) {
    const ptPath = toPtPath(pathname)
    const exists = enabledRoutes().some((r) => r.path === ptPath)
    return exists ? ptPath : '/'
  }
  const exists = enabledRoutes().some((r) => r.path === pathname && r.key !== 'agendar')
  return exists ? toEnPath(pathname) : EN_PREFIX + '/'
}

export function enabledRoutes() {
  return routes.filter((r) => r.enabled)
}

// Rotas que entram na navegação visível (nav/menu mobile), já filtradas por
// enabled e por inNav !== false.
export function navRoutes() {
  return routes.filter((r) => r.enabled && r.inNav !== false)
}

// Todas as rotas publicadas, em ambos os idiomas — usado pelo sitemap e
// pelo script de pré-renderização. Cada entrada tem o path final e o idioma.
// Âncoras da Home reutilizadas no nav/footer de qualquer página — fora da
// Home, o path leva "/" à frente: o browser navega para lá e o scroll
// nativo até à âncora acontece depois da navegação (são <a> normais, não
// <Link> do router, por isso isto já funciona sem lógica extra).
export const NAV_ANCHOR_ITEMS = [
  { anchor: 'problema', labelKey: 'nav.sobre' },
  { anchor: 'planos', labelKey: 'nav.solutions' },
  { anchor: 'metodo', labelKey: 'nav.metodo' },
  { anchor: 'faq', labelKey: 'nav.faq' },
]

export function anchorPath(anchor, onHome) {
  return onHome ? `#${anchor}` : `/#${anchor}`
}

export function allPublishedRoutes() {
  const pt = enabledRoutes().map((r) => ({ ...r, path: r.path, lang: 'pt' }))
  const en = enabledRoutes()
    .filter((r) => r.key !== 'agendar') // /agendar ainda não tem versão EN nesta fase
    .map((r) => ({ ...r, path: toEnPath(r.path), lang: 'en' }))
  return [...pt, ...en]
}
