import { createContext, useContext, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import pt from './pt.json'
import en from './en.json'

// ATENÇÃO: o conteúdo de en.json cobre nav/footer/seletor de idioma/SEO/Hero/
// formulário de contacto/página de Contacto — as secções longas da Home
// (manifesto, problema, pranchas, método, diferencial, creative, FAQ)
// continuam em português também em /en/ nesta fase. Este ficheiro é uma
// primeira versão minha, não uma tradução automática, mas precisa de
// revisão humana antes de ser tratado como copy final — ver relatório do
// Sprint 1.
const dictionaries = { pt, en }

const LanguageContext = createContext({ lang: 'pt', t: (key) => key })

// O idioma é determinado SEMPRE pela rota (/ vs /en/...), nunca por
// preferência do browser ou estado guardado — conforme pedido.
export function detectLangFromPath(pathname) {
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'pt'
}

function getByPath(obj, path) {
  return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj)
}

export function LanguageProvider({ children }) {
  const { pathname } = useLocation()
  const lang = detectLangFromPath(pathname)

  const value = useMemo(() => {
    const dict = dictionaries[lang]
    const fallback = dictionaries.pt
    const t = (key) => {
      const v = getByPath(dict, key)
      if (v !== undefined) return v
      const fb = getByPath(fallback, key)
      return fb !== undefined ? fb : key
    }
    return { lang, t }
  }, [lang])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  return useContext(LanguageContext)
}
