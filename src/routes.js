// Fonte única de verdade para a arquitetura de rotas da Onda.
//
// `enabled: true`  -> tem conteúdo real hoje, entra na navegação pública,
//                     no sitemap.xml e é pré-renderizada no build.
// `enabled: false` -> reservado para o Sprint 2. Fica documentado aqui para
//                     não reinventar a estrutura depois, mas NÃO aparece em
//                     nenhuma navegação, menu, sitemap ou link público, e
//                     não é montado no router.
//
// `enPath`: a versão em inglês do path, quando existe. Os slugs PT/EN podem
// divergir (ex: /solucoes vs /en/solutions) — por isso cada rota declara o
// seu próprio enPath em vez de o gerar por prefixo automático. `null`
// significa que esta rota ainda não tem versão publicada em inglês.
//
// `labelKey` referencia uma chave nos dicionários de i18n (src/i18n/*.json).

export const routes = [
  { key: 'home', path: '/', enPath: '/en/', labelKey: 'nav.home', enabled: true },
  { key: 'agendar', path: '/agendar', enPath: null, labelKey: 'nav.agendar', enabled: true, inNav: false },

  // Sprint 2 — páginas comerciais. /solucoes (EN: /solutions) é a página
  // hub (visão geral), as ofertas vivem em rotas de topo (venda direta),
  // software-gestao fica aninhada sob /solucoes (conteúdo de consideração,
  // não comercial — ver proposta do Sprint 2 para a distinção).
  { key: 'contacto', path: '/contacto', enPath: '/en/contact', labelKey: 'nav.contacto', enabled: true },
  { key: 'sobre', path: '/sobre', enPath: null, labelKey: 'nav.sobre', enabled: false },
  { key: 'solutions', path: '/solucoes', enPath: '/en/solutions', labelKey: 'nav.solutions', enabled: false },
  { key: 'websites', path: '/websites', enPath: '/en/websites', labelKey: 'nav.websites', enabled: true, inNav: false },
  { key: 'software', path: '/software', enPath: '/en/software', labelKey: 'nav.software', enabled: true, inNav: false },
  { key: 'automacao-ia', path: '/automacao-ia', enPath: '/en/automation-ai', labelKey: 'nav.automacaoIa', enabled: true, inNav: false },
  { key: 'software-gestao', path: '/solucoes/software-gestao', enPath: '/en/solutions/management-software', labelKey: 'nav.softwareGestao', enabled: false },
  { key: 'projetos', path: '/projetos', enPath: null, labelKey: 'nav.projetos', enabled: false },
  { key: 'projeto-hedro-casa', path: '/projetos/hedro-casa', enPath: null, labelKey: 'nav.projetoHedroCasa', enabled: false },
  { key: 'projeto-diego', path: '/projetos/diego', enPath: null, labelKey: 'nav.projetoDiego', enabled: false },
  { key: 'insights', path: '/insights', enPath: null, labelKey: 'nav.insights', enabled: false },
  { key: 'creative', path: '/creative', enPath: null, labelKey: 'nav.creative', enabled: false },
]

export function enabledRoutes() {
  return routes.filter((r) => r.enabled)
}

// Rotas que entram na navegação visível (nav/menu mobile), já filtradas por
// enabled e por inNav !== false.
export function navRoutes() {
  return routes.filter((r) => r.enabled && r.inNav !== false)
}

// O path de uma rota (por key) no idioma pedido. Fonte única para Seo/
// canonical/hreflang em cada página — nunca escrever o path à mão.
export function pathFor(key, lang) {
  const r = routes.find((x) => x.key === key)
  if (!r) return lang === 'en' ? '/en/' : '/'
  return lang === 'en' ? r.enPath : r.path
}

// O path da mesma rota no OUTRO idioma — usado em Seo (alternatePath).
export function otherLangPath(key, lang) {
  return lang === 'en' ? pathFor(key, 'pt') : pathFor(key, 'en')
}

// Dado o pathname atual (de qualquer idioma), devolve o path equivalente no
// outro idioma. Usado pelo LanguageSwitcher. Se a rota não tiver uma versão
// publicada no idioma de destino, cai em segurança para a home desse idioma.
export function equivalentPathInOtherLang(pathname) {
  const route = enabledRoutes().find((r) => r.path === pathname || r.enPath === pathname)
  if (!route) return pathname.startsWith('/en') ? '/en/' : '/'
  const isEn = route.enPath === pathname
  return isEn ? route.path : (route.enPath ?? '/en/')
}

// Âncoras da Home reutilizadas no nav/footer de qualquer página — fora da
// Home, o path leva o path da Home nesse idioma à frente ("/#x" em PT,
// "/en/#x" em EN): o browser navega para lá e o scroll nativo até à âncora
// acontece depois da navegação (são <a> normais, não <Link> do router, por
// isso isto já funciona sem lógica extra).
export const NAV_ANCHOR_ITEMS = [
  { anchor: 'problema', labelKey: 'nav.sobre' },
  { anchor: 'planos', labelKey: 'nav.solutions' },
  { anchor: 'metodo', labelKey: 'nav.metodo' },
  { anchor: 'faq', labelKey: 'nav.faq' },
]

export function anchorPath(anchor, onHome, lang = 'pt') {
  if (onHome) return `#${anchor}`
  return pathFor('home', lang) + `#${anchor}`
}

// Todas as rotas publicadas, em ambos os idiomas — usado pelo sitemap e
// pelo script de pré-renderização. Cada entrada tem o path final e o idioma.
export function allPublishedRoutes() {
  const pt = enabledRoutes().map((r) => ({ ...r, path: r.path, lang: 'pt' }))
  const en = enabledRoutes()
    .filter((r) => r.enPath)
    .map((r) => ({ ...r, path: r.enPath, lang: 'en' }))
  return [...pt, ...en]
}
