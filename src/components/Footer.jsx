import { useLanguage } from '../i18n/LanguageProvider.jsx'

export default function Footer() {
  const { t } = useLanguage()

  const links = [
    { path: '#problema', label: t('footer.sobre') },
    { path: '#planos', label: t('footer.solutions') },
    { path: '#metodo', label: t('footer.metodo') },
    { path: '#creative', label: t('footer.creative') },
    { path: '#contacto', label: t('footer.contacto') },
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
