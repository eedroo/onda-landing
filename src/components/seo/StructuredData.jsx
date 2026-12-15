import { useEffect } from 'react'
import { SITE_URL } from './Seo.jsx'

// Injeta um ou mais blocos JSON-LD no <head>. Cada bloco recebe um `id`
// próprio para poder ser substituído sem acumular duplicados ao navegar
// entre páginas client-side.
export default function StructuredData({ id, data }) {
  useEffect(() => {
    const scriptId = `structured-data-${id}`
    let el = document.getElementById(scriptId)
    if (!el) {
      el = document.createElement('script')
      el.type = 'application/ld+json'
      el.id = scriptId
      document.head.appendChild(el)
    }
    el.textContent = JSON.stringify(data)
    return () => { el?.remove() }
  }, [id, data])

  return null
}

// Dados reais da Onda — nada inventado (nome, URL e descrição coincidem
// com o que está publicado no site). Sem morada, telefone, avaliações ou
// equipa: não os temos confirmados, por isso ficam de fora.
export function organizationJsonLd(lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Onda',
    url: SITE_URL,
    description: lang === 'en'
      ? 'Onda turns business processes into simpler, more organised and efficient digital systems through websites, custom software, automation and AI.'
      : 'A Onda transforma processos empresariais em sistemas digitais mais simples, organizados e eficientes através de websites, software personalizado, automação e IA.',
  }
}

// Artigos do Insights — sem datePublished/author: não temos datas nem
// autores reais confirmados, e inventá-los violaria a regra do briefing
// de não criar dados estruturados com informação que não é verdadeira.
export function articleJsonLd({ title, description, path, lang, image }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    ...(image ? { image: SITE_URL + image } : {}),
    mainEntityOfPage: { '@type': 'WebPage', '@id': SITE_URL + path },
    publisher: { '@type': 'Organization', name: 'Onda', url: SITE_URL },
    inLanguage: lang === 'en' ? 'en' : 'pt-PT',
  }
}

export function websiteJsonLd(lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Onda',
    url: SITE_URL,
    inLanguage: lang === 'en' ? 'en' : 'pt-PT',
  }
}
