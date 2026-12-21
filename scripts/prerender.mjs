// Pré-renderização real via react-dom/server (renderToString) — SEM
// browser headless. Decisão deliberada: um Playwright/Chromium a correr
// no build da Vercel é um risco de infraestrutura (binário pode não
// existir ou faltar bibliotecas de sistema no ambiente de build), e
// `npm run build` tem de funcionar sempre em produção. renderToString usa
// só o próprio React, zero dependências novas de runtime.
//
// Processo:
//   1. (já correu) `vite build` gerou o bundle cliente em dist/
//   2. `vite build --ssr src/entry-server.jsx` gera um bundle Node em
//      dist-ssr/, capaz de correr renderToString() fora do browser
//   3. este script usa esse bundle para gerar o HTML real de cada rota
//      publicada e escreve-o em dist/<rota>/index.html, a partir do
//      index.html original como molde (mantém os mesmos <script> tags,
//      por isso o React volta a assumir o controlo ao montar no browser)
//   4. valida conteúdo mínimo por rota — build falha (exit 1) se faltar
//
// /agendar fica deliberadamente de fora: mostra disponibilidade em tempo
// real da Google Calendar API — pré-renderizar guardaria uma fotografia
// desatualizada dos horários livres. Mantém-se exatamente como está.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { pathFor, otherLangPath } from '../src/routes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(__dirname, '..')
const DIST = path.join(ROOT, 'dist')
const DIST_SSR = path.join(ROOT, 'dist-ssr')
const SITE_URL = 'https://onda.work'

// Lidas diretamente do disco (não importadas) para este script correr em
// Node puro, sem passar pelo bundler — são os MESMOS ficheiros que
// src/i18n/*.json e src/components/Seo.jsx usam no cliente; a fonte de
// verdade do texto é uma só, só a forma de o ler aqui é diferente.
async function loadJson(relPath) {
  const raw = await readFile(path.join(ROOT, relPath), 'utf-8')
  return JSON.parse(raw)
}

function assertNonEmpty(label, value, minLength = 1) {
  if (!value || String(value).trim().length < minLength) {
    throw new Error(`Pré-renderização falhou para "${label}": valor ausente ou demasiado curto (${JSON.stringify(value)})`)
  }
}

function stripTags(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function buildHead({ title, description, canonicalPath, altPath, lang, jsonLdList, image }) {
  const canonical = SITE_URL + canonicalPath
  const alternates = [{ hreflang: lang === 'en' ? 'en' : 'pt', href: canonical }]
  if (altPath) alternates.push({ hreflang: lang === 'en' ? 'pt' : 'en', href: SITE_URL + altPath })
  alternates.push({ hreflang: 'x-default', href: lang === 'en' && altPath ? SITE_URL + altPath : canonical })
  const ogImage = image ? SITE_URL + image : null

  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}">`,
    `<link rel="canonical" href="${canonical}">`,
    ...alternates.map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${a.href}">`),
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Onda">`,
    `<meta property="og:locale" content="${lang === 'en' ? 'en_US' : 'pt_PT'}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${title}">`,
    `<meta name="twitter:description" content="${description}">`,
    ...(ogImage ? [`<meta property="og:image" content="${ogImage}">`, `<meta name="twitter:image" content="${ogImage}">`] : []),
    ...jsonLdList.map((data) => `<script type="application/ld+json">${JSON.stringify(data)}</script>`),
  ]
  // Só entra no HTML se a variável existir — ver .env.example.
  if (process.env.GOOGLE_SITE_VERIFICATION) {
    tags.push(`<meta name="google-site-verification" content="${process.env.GOOGLE_SITE_VERIFICATION}">`)
  }
  return tags.join('\n    ')
}

function jsonLdFor(lang) {
  const org = {
    '@context': 'https://schema.org', '@type': 'Organization', name: 'Onda', url: SITE_URL,
    description: lang === 'en'
      ? 'Onda turns business processes into simpler, more organised and efficient digital systems through websites, custom software, automation and AI.'
      : 'A Onda transforma processos empresariais em sistemas digitais mais simples, organizados e eficientes através de websites, software personalizado, automação e IA.',
  }
  const site = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Onda', url: SITE_URL, inLanguage: lang === 'en' ? 'en' : 'pt-PT' }
  return [org, site]
}

// O index.html original (saído do `vite build`) já tem um <title> e uma
// meta description estáticos — removê-los antes de injetar os
// específicos de cada rota/idioma, para não duplicar.
function stripDefaultHead(template) {
  return template
    .replace(/\s*<title>.*?<\/title>/i, '')
    .replace(/\s*<meta name="description"[^>]*>/i, '')
}

async function writeRoute({ pristineTemplate, appHtml, head, routePath, minTextLength, label }) {
  const cleaned = stripDefaultHead(pristineTemplate)
  const withHead = cleaned.replace('</head>', `    ${head}\n  </head>`)
  const withApp = withHead.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)

  const visibleText = stripTags(withApp)
  if (visibleText.length < minTextLength) {
    throw new Error(`Pré-renderização falhou para "${label}": só ${visibleText.length} caracteres de texto visível (mínimo ${minTextLength})`)
  }

  const outDir = routePath === '/' ? DIST : path.join(DIST, routePath.replace(/^\//, '').replace(/\/$/, ''))
  await mkdir(outDir, { recursive: true })
  await writeFile(path.join(outDir, 'index.html'), withApp)
  console.log(`✓ ${routePath} — "${label}" (${visibleText.length} caracteres de texto visível)`)
}

async function main() {
  console.log('→ a compilar bundle de servidor (vite build --ssr)…')
  execSync('npx vite build --ssr src/entry-server.jsx --outDir dist-ssr', { cwd: ROOT, stdio: 'inherit' })

  const { renderApp } = await import(path.join(DIST_SSR, 'entry-server.js') + `?t=${Date.now()}`)
  const pt = await loadJson('src/i18n/pt.json')
  const en = await loadJson('src/i18n/en.json')

  // Lido UMA ÚNICA VEZ, antes de qualquer escrita — dist/index.html é um
  // dos ficheiros de saída, por isso não se pode voltar a ler do disco
  // entre rotas (a primeira escrita já o teria substituído).
  const pristineTemplate = await readFile(path.join(DIST, 'index.html'), 'utf-8')

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('home', 'pt')),
    head: buildHead({ title: pt.seo.home.title, description: pt.seo.home.description, canonicalPath: pathFor('home', 'pt'), altPath: otherLangPath('home', 'pt'), lang: 'pt', jsonLdList: jsonLdFor('pt') }),
    routePath: pathFor('home', 'pt'), minTextLength: 1500, label: pt.seo.home.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('home', 'en')),
    head: buildHead({ title: en.seo.home.title, description: en.seo.home.description, canonicalPath: pathFor('home', 'en'), altPath: otherLangPath('home', 'en'), lang: 'en', jsonLdList: jsonLdFor('en') }),
    routePath: pathFor('home', 'en'), minTextLength: 1500, label: en.seo.home.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('contacto', 'pt')),
    head: buildHead({ title: pt.seo.contacto.title, description: pt.seo.contacto.description, canonicalPath: pathFor('contacto', 'pt'), altPath: otherLangPath('contacto', 'pt'), lang: 'pt', jsonLdList: jsonLdFor('pt') }),
    routePath: pathFor('contacto', 'pt'), minTextLength: 400, label: pt.seo.contacto.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('contacto', 'en')),
    head: buildHead({ title: en.seo.contacto.title, description: en.seo.contacto.description, canonicalPath: pathFor('contacto', 'en'), altPath: otherLangPath('contacto', 'en'), lang: 'en', jsonLdList: jsonLdFor('en') }),
    routePath: pathFor('contacto', 'en'), minTextLength: 400, label: en.seo.contacto.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('software', 'pt')),
    head: buildHead({ title: pt.seo.software.title, description: pt.seo.software.description, canonicalPath: pathFor('software', 'pt'), altPath: otherLangPath('software', 'pt'), lang: 'pt', jsonLdList: jsonLdFor('pt') }),
    routePath: pathFor('software', 'pt'), minTextLength: 2000, label: pt.seo.software.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('software', 'en')),
    head: buildHead({ title: en.seo.software.title, description: en.seo.software.description, canonicalPath: pathFor('software', 'en'), altPath: otherLangPath('software', 'en'), lang: 'en', jsonLdList: jsonLdFor('en') }),
    routePath: pathFor('software', 'en'), minTextLength: 2000, label: en.seo.software.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('websites', 'pt')),
    head: buildHead({ title: pt.seo.websites.title, description: pt.seo.websites.description, canonicalPath: pathFor('websites', 'pt'), altPath: otherLangPath('websites', 'pt'), lang: 'pt', jsonLdList: jsonLdFor('pt') }),
    routePath: pathFor('websites', 'pt'), minTextLength: 2000, label: pt.seo.websites.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('websites', 'en')),
    head: buildHead({ title: en.seo.websites.title, description: en.seo.websites.description, canonicalPath: pathFor('websites', 'en'), altPath: otherLangPath('websites', 'en'), lang: 'en', jsonLdList: jsonLdFor('en') }),
    routePath: pathFor('websites', 'en'), minTextLength: 2000, label: en.seo.websites.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('automacao-ia', 'pt')),
    head: buildHead({ title: pt.seo.automacaoIa.title, description: pt.seo.automacaoIa.description, canonicalPath: pathFor('automacao-ia', 'pt'), altPath: otherLangPath('automacao-ia', 'pt'), lang: 'pt', jsonLdList: jsonLdFor('pt') }),
    routePath: pathFor('automacao-ia', 'pt'), minTextLength: 2000, label: pt.seo.automacaoIa.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('automacao-ia', 'en')),
    head: buildHead({ title: en.seo.automacaoIa.title, description: en.seo.automacaoIa.description, canonicalPath: pathFor('automacao-ia', 'en'), altPath: otherLangPath('automacao-ia', 'en'), lang: 'en', jsonLdList: jsonLdFor('en') }),
    routePath: pathFor('automacao-ia', 'en'), minTextLength: 2000, label: en.seo.automacaoIa.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('solutions', 'pt')),
    head: buildHead({ title: pt.seo.solutions.title, description: pt.seo.solutions.description, canonicalPath: pathFor('solutions', 'pt'), altPath: otherLangPath('solutions', 'pt'), lang: 'pt', jsonLdList: jsonLdFor('pt') }),
    routePath: pathFor('solutions', 'pt'), minTextLength: 2000, label: pt.seo.solutions.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('solutions', 'en')),
    head: buildHead({ title: en.seo.solutions.title, description: en.seo.solutions.description, canonicalPath: pathFor('solutions', 'en'), altPath: otherLangPath('solutions', 'en'), lang: 'en', jsonLdList: jsonLdFor('en') }),
    routePath: pathFor('solutions', 'en'), minTextLength: 2000, label: en.seo.solutions.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('sobre', 'pt')),
    head: buildHead({ title: pt.seo.sobre.title, description: pt.seo.sobre.description, canonicalPath: pathFor('sobre', 'pt'), altPath: otherLangPath('sobre', 'pt'), lang: 'pt', jsonLdList: jsonLdFor('pt') }),
    routePath: pathFor('sobre', 'pt'), minTextLength: 1500, label: pt.seo.sobre.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('sobre', 'en')),
    head: buildHead({ title: en.seo.sobre.title, description: en.seo.sobre.description, canonicalPath: pathFor('sobre', 'en'), altPath: otherLangPath('sobre', 'en'), lang: 'en', jsonLdList: jsonLdFor('en') }),
    routePath: pathFor('sobre', 'en'), minTextLength: 1500, label: en.seo.sobre.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('creative', 'pt')),
    head: buildHead({ title: pt.seo.creative.title, description: pt.seo.creative.description, canonicalPath: pathFor('creative', 'pt'), altPath: otherLangPath('creative', 'pt'), lang: 'pt', jsonLdList: jsonLdFor('pt') }),
    routePath: pathFor('creative', 'pt'), minTextLength: 1200, label: pt.seo.creative.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('creative', 'en')),
    head: buildHead({ title: en.seo.creative.title, description: en.seo.creative.description, canonicalPath: pathFor('creative', 'en'), altPath: otherLangPath('creative', 'en'), lang: 'en', jsonLdList: jsonLdFor('en') }),
    routePath: pathFor('creative', 'en'), minTextLength: 1200, label: en.seo.creative.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('projetos', 'pt')),
    head: buildHead({ title: pt.seo.projetos.title, description: pt.seo.projetos.description, canonicalPath: pathFor('projetos', 'pt'), altPath: otherLangPath('projetos', 'pt'), lang: 'pt', jsonLdList: jsonLdFor('pt') }),
    routePath: pathFor('projetos', 'pt'), minTextLength: 600, label: pt.seo.projetos.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('projetos', 'en')),
    head: buildHead({ title: en.seo.projetos.title, description: en.seo.projetos.description, canonicalPath: pathFor('projetos', 'en'), altPath: otherLangPath('projetos', 'en'), lang: 'en', jsonLdList: jsonLdFor('en') }),
    routePath: pathFor('projetos', 'en'), minTextLength: 600, label: en.seo.projetos.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('projeto-diego', 'pt')),
    head: buildHead({ title: pt.seo.projetoDiego.title, description: pt.seo.projetoDiego.description, canonicalPath: pathFor('projeto-diego', 'pt'), altPath: otherLangPath('projeto-diego', 'pt'), lang: 'pt', jsonLdList: jsonLdFor('pt'), image: pt.projetoDiegoPage.heroImage }),
    routePath: pathFor('projeto-diego', 'pt'), minTextLength: 1500, label: pt.seo.projetoDiego.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('projeto-diego', 'en')),
    head: buildHead({ title: en.seo.projetoDiego.title, description: en.seo.projetoDiego.description, canonicalPath: pathFor('projeto-diego', 'en'), altPath: otherLangPath('projeto-diego', 'en'), lang: 'en', jsonLdList: jsonLdFor('en'), image: en.projetoDiegoPage.heroImage }),
    routePath: pathFor('projeto-diego', 'en'), minTextLength: 1500, label: en.seo.projetoDiego.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('insights', 'pt')),
    head: buildHead({ title: pt.seo.insights.title, description: pt.seo.insights.description, canonicalPath: pathFor('insights', 'pt'), altPath: otherLangPath('insights', 'pt'), lang: 'pt', jsonLdList: jsonLdFor('pt') }),
    routePath: pathFor('insights', 'pt'), minTextLength: 800, label: pt.seo.insights.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('insights', 'en')),
    head: buildHead({ title: en.seo.insights.title, description: en.seo.insights.description, canonicalPath: pathFor('insights', 'en'), altPath: otherLangPath('insights', 'en'), lang: 'en', jsonLdList: jsonLdFor('en') }),
    routePath: pathFor('insights', 'en'), minTextLength: 800, label: en.seo.insights.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('insight-crescimento', 'pt')),
    head: buildHead({ title: pt.seo.insightCrescimento.title, description: pt.seo.insightCrescimento.description, canonicalPath: pathFor('insight-crescimento', 'pt'), altPath: otherLangPath('insight-crescimento', 'pt'), lang: 'pt', jsonLdList: jsonLdFor('pt'), image: '/insights/crescimento-empresarial.jpg' }),
    routePath: pathFor('insight-crescimento', 'pt'), minTextLength: 2500, label: pt.seo.insightCrescimento.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('insight-crescimento', 'en')),
    head: buildHead({ title: en.seo.insightCrescimento.title, description: en.seo.insightCrescimento.description, canonicalPath: pathFor('insight-crescimento', 'en'), altPath: otherLangPath('insight-crescimento', 'en'), lang: 'en', jsonLdList: jsonLdFor('en'), image: '/insights/crescimento-empresarial.jpg' }),
    routePath: pathFor('insight-crescimento', 'en'), minTextLength: 2500, label: en.seo.insightCrescimento.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('insight-sinais', 'pt')),
    head: buildHead({ title: pt.seo.insightSinais.title, description: pt.seo.insightSinais.description, canonicalPath: pathFor('insight-sinais', 'pt'), altPath: otherLangPath('insight-sinais', 'pt'), lang: 'pt', jsonLdList: jsonLdFor('pt'), image: '/insights/sinais-sistema-gestao.jpg' }),
    routePath: pathFor('insight-sinais', 'pt'), minTextLength: 2500, label: pt.seo.insightSinais.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('insight-sinais', 'en')),
    head: buildHead({ title: en.seo.insightSinais.title, description: en.seo.insightSinais.description, canonicalPath: pathFor('insight-sinais', 'en'), altPath: otherLangPath('insight-sinais', 'en'), lang: 'en', jsonLdList: jsonLdFor('en'), image: '/insights/sinais-sistema-gestao.jpg' }),
    routePath: pathFor('insight-sinais', 'en'), minTextLength: 2500, label: en.seo.insightSinais.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('insight-comparacao', 'pt')),
    head: buildHead({ title: pt.seo.insightComparacao.title, description: pt.seo.insightComparacao.description, canonicalPath: pathFor('insight-comparacao', 'pt'), altPath: otherLangPath('insight-comparacao', 'pt'), lang: 'pt', jsonLdList: jsonLdFor('pt'), image: '/insights/software-personalizado-vs-pronto.jpg' }),
    routePath: pathFor('insight-comparacao', 'pt'), minTextLength: 2500, label: pt.seo.insightComparacao.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('insight-comparacao', 'en')),
    head: buildHead({ title: en.seo.insightComparacao.title, description: en.seo.insightComparacao.description, canonicalPath: pathFor('insight-comparacao', 'en'), altPath: otherLangPath('insight-comparacao', 'en'), lang: 'en', jsonLdList: jsonLdFor('en'), image: '/insights/software-personalizado-vs-pronto.jpg' }),
    routePath: pathFor('insight-comparacao', 'en'), minTextLength: 2500, label: en.seo.insightComparacao.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('software-gestao', 'pt')),
    head: buildHead({ title: pt.seo.softwareGestao.title, description: pt.seo.softwareGestao.description, canonicalPath: pathFor('software-gestao', 'pt'), altPath: otherLangPath('software-gestao', 'pt'), lang: 'pt', jsonLdList: jsonLdFor('pt'), image: '/insights/software-gestao.jpg' }),
    routePath: pathFor('software-gestao', 'pt'), minTextLength: 2000, label: pt.seo.softwareGestao.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('software-gestao', 'en')),
    head: buildHead({ title: en.seo.softwareGestao.title, description: en.seo.softwareGestao.description, canonicalPath: pathFor('software-gestao', 'en'), altPath: otherLangPath('software-gestao', 'en'), lang: 'en', jsonLdList: jsonLdFor('en'), image: '/insights/software-gestao.jpg' }),
    routePath: pathFor('software-gestao', 'en'), minTextLength: 2000, label: en.seo.softwareGestao.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('privacidade', 'pt')),
    head: buildHead({ title: pt.seo.privacidade.title, description: pt.seo.privacidade.description, canonicalPath: pathFor('privacidade', 'pt'), altPath: otherLangPath('privacidade', 'pt'), lang: 'pt', jsonLdList: jsonLdFor('pt') }),
    routePath: pathFor('privacidade', 'pt'), minTextLength: 1500, label: pt.seo.privacidade.title,
  })

  await writeRoute({
    pristineTemplate,
    appHtml: renderApp(pathFor('privacidade', 'en')),
    head: buildHead({ title: en.seo.privacidade.title, description: en.seo.privacidade.description, canonicalPath: pathFor('privacidade', 'en'), altPath: otherLangPath('privacidade', 'en'), lang: 'en', jsonLdList: jsonLdFor('en') }),
    routePath: pathFor('privacidade', 'en'), minTextLength: 1500, label: en.seo.privacidade.title,
  })

  const appHtml404 = renderApp('/__prerender_404_probe__')

  // 404 — ficheiro especial que a Vercel serve automaticamente, com
  // estado HTTP 404 real, para qualquer path sem correspondência.
  const html404 = stripDefaultHead(pristineTemplate)
    .replace('</head>', `    <title>Página não encontrada — Onda</title>\n    <meta name="robots" content="noindex">\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${appHtml404}</div>`)
  await writeFile(path.join(DIST, '404.html'), html404)
  console.log('✓ 404.html gerado')

  await rm(DIST_SSR, { recursive: true, force: true })
  console.log('\nPré-renderização concluída.')
}

main().catch((err) => {
  console.error('\n✗ PRÉ-RENDERIZAÇÃO FALHOU — build interrompido.')
  console.error(err.message)
  process.exit(1)
})
