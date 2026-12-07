import { Link, useLocation } from 'react-router-dom'
import { useLanguage } from '../../i18n/LanguageProvider.jsx'
import { equivalentPathInOtherLang } from '../../routes.js'

// Seletor de idioma — encaminha sempre para a página equivalente no outro
// idioma quando ela existe; caso contrário cai para a home desse idioma
// (nunca para uma página inexistente ou vazia).
export default function LanguageSwitcher({ className }) {
  const { lang, t } = useLanguage()
  const { pathname } = useLocation()
  const otherPath = equivalentPathInOtherLang(pathname)
  const otherLang = lang === 'pt' ? 'en' : 'pt'

  return (
    <Link
      to={otherPath}
      className={className}
      aria-label={t('languageSwitcher.label')}
      lang={otherLang}
    >
      {t(`languageSwitcher.${otherLang}`)}
    </Link>
  )
}
