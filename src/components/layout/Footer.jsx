import { useEffect, useState } from 'react'
import { Farol } from '@onda/design-system'
import { useLanguage } from '../../i18n/LanguageProvider.jsx'
import { anchorPath, pathFor } from '../../routes.js'
import { getDadosOnda, loadDadosOnda } from '../../lib/dadosOnda.js'

// `onHome` ajusta a âncora de "Método" (#x na Home, <home>#x fora dela —
// ver anchorPath em routes.js) — é a única secção deste footer que ainda
// não tem página própria. Sobre, Soluções, Projetos, Creative.Onda e
// Contacto já são rotas reais e usam sempre pathFor(), independentemente
// da página onde o footer está montado.
export default function Footer({ onHome = true }) {
  const { lang, t } = useLanguage()
  const [dados, setDados] = useState(getDadosOnda())

  useEffect(() => {
    let active = true
    loadDadosOnda().then((d) => { if (active) setDados(d) })
    return () => { active = false }
  }, [])

  const contactos = [dados.email, dados.telefone].filter(Boolean)

  const links = [
    { path: pathFor('sobre', lang), label: t('footer.sobre') },
    { path: pathFor('solutions', lang), label: t('footer.solutions') },
    { path: pathFor('projetos', lang), label: t('footer.projetos') },
    { path: pathFor('insights', lang), label: t('footer.insights') },
    { path: anchorPath('metodo', onHome, lang), label: t('footer.metodo') },
    { path: pathFor('creative', lang), label: t('footer.creative') },
    { path: pathFor('contacto', lang), label: t('footer.contacto') },
    { path: pathFor('privacidade', lang), label: t('footer.privacidade') },
  ]

  return (
    <footer>
      <div className="footer-logo"><Farol size={18} aria-hidden="true" /> ONDA</div>
      <ul className="footer-links">
        {links.map((l) => (
          <li key={l.path}><a href={l.path}>{l.label}</a></li>
        ))}
      </ul>
      {contactos.length > 0 && (
        <p className="footer-contact">
          {dados.email && <a href={`mailto:${dados.email}`}>{dados.email}</a>}
          {dados.email && dados.telefone && ' · '}
          {dados.telefone && <a href={`tel:${dados.telefone.replace(/\s+/g, '')}`}>{dados.telefone}</a>}
        </p>
      )}
      <p className="footer-copy">{t('footer.copy')}</p>
    </footer>
  )
}
