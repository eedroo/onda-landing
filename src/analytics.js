// Analytics (GA4) — totalmente condicional. Sem VITE_GA_MEASUREMENT_ID
// definido, nada disto faz nada (sem pedidos de rede, sem scripts
// carregados). Nunca colocar o ID diretamente no código: só via variável
// de ambiente, lida em build-time pelo Vite.
const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID

let loaded = false

export function initAnalytics() {
  if (!GA_ID || loaded || typeof document === 'undefined') return
  loaded = true

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
  document.head.appendChild(script)

  window.dataLayer = window.dataLayer || []
  function gtag() { window.dataLayer.push(arguments) }
  window.gtag = gtag
  gtag('js', new Date())
  gtag('config', GA_ID, { send_page_view: false })
}

// Eventos preparados mas inertes sem GA_ID — chamar livremente em toda a
// app; se o analytics não estiver configurado, isto é um no-op silencioso.
export function trackEvent(name, params = {}) {
  if (!GA_ID || typeof window === 'undefined' || !window.gtag) return
  window.gtag('event', name, params)
}

export function trackPageview(path, lang) {
  trackEvent('page_view', { page_path: path, page_language: lang })
}

export const isAnalyticsConfigured = Boolean(GA_ID)
