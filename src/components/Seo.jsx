import { useEffect } from 'react'

export const SITE_URL = 'https://onda.work'

function upsertTag(selector, createEl) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = createEl()
    el.setAttribute('data-seo-managed', 'true')
    document.head.appendChild(el)
  }
  return el
}

// Gere <title>, meta description, canonical, hreflang (PT/EN) e as tags
// Open Graph / Twitter Card de cada página. Não usa react-helmet-async —
// evitar mais uma dependência para algo que document.head resolve bem.
//
// `path` é o pathname atual (para canonical/og:url). `alternatePath`, se
// existir, é o path da página equivalente no outro idioma (para hreflang).
export default function Seo({ title, description, path, lang, alternatePath, image }) {
  useEffect(() => {
    document.title = title
    document.documentElement.lang = lang

    const canonicalUrl = SITE_URL + path

    upsertTag('meta[name="description"]', () => {
      const m = document.createElement('meta')
      m.setAttribute('name', 'description')
      return m
    }).setAttribute('content', description)

    upsertTag('link[rel="canonical"]', () => {
      const l = document.createElement('link')
      l.setAttribute('rel', 'canonical')
      return l
    }).setAttribute('href', canonicalUrl)

    // hreflang: sempre aponta para as duas versões que existem hoje (PT e,
    // quando aplicável, EN), mais x-default a apontar para PT.
    document.head.querySelectorAll('link[rel="alternate"][data-seo-managed]').forEach((el) => el.remove())
    const alternates = [{ hreflang: lang === 'en' ? 'en' : 'pt', href: canonicalUrl }]
    if (alternatePath) {
      alternates.push({ hreflang: lang === 'en' ? 'pt' : 'en', href: SITE_URL + alternatePath })
    }
    alternates.push({ hreflang: 'x-default', href: lang === 'en' && alternatePath ? SITE_URL + alternatePath : canonicalUrl })
    alternates.forEach(({ hreflang, href }) => {
      const l = document.createElement('link')
      l.setAttribute('rel', 'alternate')
      l.setAttribute('hreflang', hreflang)
      l.setAttribute('href', href)
      l.setAttribute('data-seo-managed', 'true')
      document.head.appendChild(l)
    })

    const ogImage = image ? SITE_URL + image : null
    const metaPairs = [
      ['property', 'og:title', title],
      ['property', 'og:description', description],
      ['property', 'og:url', canonicalUrl],
      ['property', 'og:type', 'website'],
      ['property', 'og:site_name', 'Onda'],
      ['property', 'og:locale', lang === 'en' ? 'en_US' : 'pt_PT'],
      ['name', 'twitter:card', 'summary_large_image'],
      ['name', 'twitter:title', title],
      ['name', 'twitter:description', description],
    ]
    if (ogImage) {
      metaPairs.push(['property', 'og:image', ogImage])
      metaPairs.push(['name', 'twitter:image', ogImage])
    }
    metaPairs.forEach(([attr, key, content]) => {
      upsertTag(`meta[${attr}="${key}"]`, () => {
        const m = document.createElement('meta')
        m.setAttribute(attr, key)
        return m
      }).setAttribute('content', content)
    })
  }, [title, description, path, lang, alternatePath, image])

  return null
}
