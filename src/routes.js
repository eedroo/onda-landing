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
  // `inNav: false` aqui — a Home já tem o seu próprio link via logo, não
  // precisa de se repetir na lista de nav.
  { key: 'home', path: '/', enPath: '/en/', labelKey: 'nav.home', enabled: true, inNav: false },
  { key: 'agendar', path: '/agendar', enPath: null, labelKey: 'nav.agendar', enabled: true, inNav: false },

  // Sprint 5 — arquitetura institucional. /sobre e /solucoes entram na nav
  // principal (ver navRoutes()); /contacto continua fora dela porque já
  // tem destaque próprio como CTA do Header (duplicá-la na lista de links
  // seria redundante, não acrescenta descoberta).
  { key: 'contacto', path: '/contacto', enPath: '/en/contact', labelKey: 'nav.contacto', enabled: true, inNav: false },
  { key: 'sobre', path: '/sobre', enPath: '/en/about', labelKey: 'nav.sobre', enabled: true },
  { key: 'solutions', path: '/solucoes', enPath: '/en/solutions', labelKey: 'nav.solutions', enabled: true },

  // As 3 páginas comerciais ficam fora da nav principal de propósito — são
  // descobertas através do hub /solucoes, não como itens de topo (decisão
  // explícita do Sprint 5).
  { key: 'websites', path: '/websites', enPath: '/en/websites', labelKey: 'nav.websites', enabled: true, inNav: false },
  { key: 'software', path: '/software', enPath: '/en/software', labelKey: 'nav.software', enabled: true, inNav: false },
  { key: 'automacao-ia', path: '/automacao-ia', enPath: '/en/automation-ai', labelKey: 'nav.automacaoIa', enabled: true, inNav: false },
  { key: 'software-gestao', path: '/solucoes/software-gestao', enPath: '/en/solutions/management-software', labelKey: 'nav.softwareGestao', enabled: true, inNav: false },

  // Sprint 6 — portefólio. /projetos entra na nav principal; os estudos de
  // caso individuais não (chega-se a eles a partir da página geral).
  // Cada estudo de caso usa a página genérica CaseStudy (ver `cases` abaixo).
  // Os cases da Hedro Casa, MYGLOW e FitnessClub partem dos repositórios
  // reais; as capturas do sistema e das apps usam dados fictícios.
  { key: 'projetos', path: '/projetos', enPath: '/en/projects', labelKey: 'nav.projetos', enabled: true },
  { key: 'projeto-hedro-casa-os', path: '/projetos/hedro-casa-os', enPath: '/en/projects/hedro-casa-os', labelKey: 'nav.projetoHedroCasaOs', enabled: true, inNav: false },
  { key: 'projeto-hedro-casa', path: '/projetos/hedro-casa', enPath: '/en/projects/hedro-casa', labelKey: 'nav.projetoHedroCasa', enabled: true, inNav: false },
  { key: 'projeto-diego', path: '/projetos/diego', enPath: '/en/projects/diego', labelKey: 'nav.projetoDiego', enabled: true, inNav: false },
  { key: 'projeto-myglow', path: '/projetos/myglow', enPath: '/en/projects/myglow', labelKey: 'nav.projetoMyglow', enabled: true, inNav: false },
  { key: 'projeto-fitnessclub', path: '/projetos/fitnessclub', enPath: '/en/projects/fitnessclub', labelKey: 'nav.projetoFitnessclub', enabled: true, inNav: false },
  { key: 'projeto-onda-os', path: '/projetos/onda-os', enPath: '/en/projects/onda-os', labelKey: 'nav.projetoOndaOs', enabled: true, inNav: false },
  // Sprint 7 — centro editorial. /insights entra na nav principal; os
  // artigos individuais não (chega-se a eles a partir do hub e do funil
  // de ligações internas entre artigos).
  { key: 'insights', path: '/insights', enPath: '/en/insights', labelKey: 'nav.insights', enabled: true },
  { key: 'insight-crescimento', path: '/insights/crescimento-empresarial', enPath: '/en/insights/business-growth', labelKey: 'nav.insightCrescimento', enabled: true, inNav: false },
  { key: 'insight-sinais', path: '/insights/sinais-sistema-gestao', enPath: '/en/insights/signs-management-system', labelKey: 'nav.insightSinais', enabled: true, inNav: false },
  { key: 'insight-comparacao', path: '/insights/software-personalizado-vs-pronto', enPath: '/en/insights/custom-vs-off-the-shelf-software', labelKey: 'nav.insightComparacao', enabled: true, inNav: false },

  // Creative.Onda — divisão complementar, acedida pelo footer e pela
  // página Sobre, não como item de topo (ver briefing do Sprint 5).
  { key: 'creative', path: '/creative', enPath: '/en/creative', labelKey: 'nav.creative', enabled: true, inNav: false },

  // Política de privacidade — exigida pela Google para publicar a app
  // OAuth (Google Calendar) do /agendar. Acedida pelo footer.
  { key: 'privacidade', path: '/privacidade', enPath: '/en/privacy', labelKey: 'footer.privacidade', enabled: true, inNav: false },
]

// Estudos de caso: rota → chaves de i18n (`<pageKey>` e `seo.<seoKey>`).
// Fonte única para o router (App/entry-server) e para a pré-renderização.
export const cases = [
  { routeKey: 'projeto-hedro-casa-os', pageKey: 'projetoHedroCasaOsPage', seoKey: 'projetoHedroCasaOs', trackingPage: 'projeto_hedro_casa_os' },
  { routeKey: 'projeto-hedro-casa', pageKey: 'projetoHedroCasaPage', seoKey: 'projetoHedroCasa', trackingPage: 'projeto_hedro_casa' },
  { routeKey: 'projeto-diego', pageKey: 'projetoDiegoPage', seoKey: 'projetoDiego', trackingPage: 'projeto_diego' },
  { routeKey: 'projeto-myglow', pageKey: 'projetoMyglowPage', seoKey: 'projetoMyglow', trackingPage: 'projeto_myglow' },
  { routeKey: 'projeto-fitnessclub', pageKey: 'projetoFitnessclubPage', seoKey: 'projetoFitnessclub', trackingPage: 'projeto_fitnessclub' },
  { routeKey: 'projeto-onda-os', pageKey: 'projetoOndaOsPage', seoKey: 'projetoOndaOs', trackingPage: 'projeto_onda_os' },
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

// Usado pelo Footer para a âncora "Método" (ainda sem página própria) —
// fora da Home, o path leva o path da Home nesse idioma à frente ("/#x" em
// PT, "/en/#x" em EN): o browser navega para lá e o scroll nativo até à
// âncora acontece depois da navegação (são <a> normais, não <Link> do
// router, por isso isto já funciona sem lógica extra).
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
