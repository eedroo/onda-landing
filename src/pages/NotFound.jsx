import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageProvider.jsx'

const COPY = {
  pt: {
    title: 'Página não encontrada — Onda',
    heading: 'Esta página não existe.',
    body: 'O link pode estar errado ou a página já não está disponível.',
    cta: 'Voltar ao início',
  },
  en: {
    title: 'Page not found — Onda',
    heading: "This page doesn't exist.",
    body: 'The link may be wrong or the page is no longer available.',
    cta: 'Back to home',
  },
}

export default function NotFound() {
  const { lang } = useLanguage()
  const c = COPY[lang] || COPY.pt
  const home = lang === 'en' ? '/en/' : '/'

  useEffect(() => {
    document.title = c.title
    let meta = document.head.querySelector('meta[name="robots"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.setAttribute('name', 'robots')
      document.head.appendChild(meta)
    }
    meta.setAttribute('content', 'noindex')
  }, [c.title])

  return (
    <div
      style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: '1.5rem',
        background: '#080808', color: '#F0EEE8',
        fontFamily: "'Inter', sans-serif", textAlign: 'center', padding: '2rem',
      }}
    >
      <p style={{ fontSize: '0.78rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#888680' }}>404</p>
      <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 'clamp(1.8rem,4vw,2.8rem)', fontWeight: 700 }}>{c.heading}</h1>
      <p style={{ color: '#888680', maxWidth: '420px' }}>{c.body}</p>
      <Link
        to={home}
        style={{
          background: '#F0EEE8', color: '#080808', padding: '0.85rem 2rem',
          borderRadius: '99px', fontWeight: 600, textDecoration: 'none',
          fontFamily: "'Space Grotesk', sans-serif",
        }}
      >
        {c.cta}
      </Link>
    </div>
  )
}
