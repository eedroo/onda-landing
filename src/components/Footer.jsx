import { useLanguage } from '../i18n/LanguageProvider.jsx'
import { anchorPath } from '../routes.js'

const FOOTER_ANCHOR_ITEMS = [
  { anchor: 'problema', labelKey: 'footer.sobre' },
  { anchor: 'planos', labelKey: 'footer.solutions' },
  { anchor: 'metodo', labelKey: 'footer.metodo' },
]

// `onHome` ajusta as âncoras (#x na Home, /#x fora dela — ver anchorPath em
// routes.js). "Contacto" é sempre a rota real /contacto: é a porta de
// entrada comercial, nunca uma âncora.
export default function Footer({ onHome = true }) {
  const { t } = useLanguage()

  const links = [
    ...FOOTER_ANCHOR_ITEMS.map((item) => ({ path: anchorPath(item.anchor, onHome), label: t(item.labelKey) })),
    { path: anchorPath('creative', onHome), label: t('footer.creative') },
    { path: '/contacto', label: t('footer.contacto') },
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
