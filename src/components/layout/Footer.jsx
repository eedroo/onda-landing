import { useLanguage } from '../../i18n/LanguageProvider.jsx'
import { anchorPath, pathFor } from '../../routes.js'

const FOOTER_ANCHOR_ITEMS = [
  { anchor: 'problema', labelKey: 'footer.sobre' },
  { anchor: 'planos', labelKey: 'footer.solutions' },
  { anchor: 'metodo', labelKey: 'footer.metodo' },
]

// `onHome` ajusta as âncoras (#x na Home, <home>#x fora dela — ver
// anchorPath em routes.js). O idioma vem do contexto (a página que usa o
// Footer já está dentro do LanguageProvider certo). "Contacto" é sempre a
// rota real /contacto (ou /en/contact): é a porta de entrada comercial,
// nunca uma âncora.
export default function Footer({ onHome = true }) {
  const { lang, t } = useLanguage()

  const links = [
    ...FOOTER_ANCHOR_ITEMS.map((item) => ({ path: anchorPath(item.anchor, onHome, lang), label: t(item.labelKey) })),
    { path: anchorPath('creative', onHome, lang), label: t('footer.creative') },
    { path: pathFor('contacto', lang), label: t('footer.contacto') },
  ]

  return (
    <footer>
      <div className="footer-logo">✦ ONDA</div>
      <ul className="footer-links">
        {links.map((l) => (
          <li key={l.path}><a href={l.path}>{l.label}</a></li>
        ))}
      </ul>
      <p className="footer-copy">{t('footer.copy')}</p>
    </footer>
  )
}
