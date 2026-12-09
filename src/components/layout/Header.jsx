import { useRef, useState } from 'react'
import { Farol } from '@onda/design-system'
import { useLanguage } from '../../i18n/LanguageProvider.jsx'
import LanguageSwitcher from './LanguageSwitcher.jsx'
import MobileNav from './MobileNav.jsx'

// Header reutilizável: logo + nav desktop + CTA + seletor de idioma, com
// menu hambúrguer acessível em mobile. `navItems` são os destinos reais de
// hoje (âncoras da Home); páginas futuras (Projetos, Insights...) só
// entram aqui quando existirem — nunca como links "mortos".
export default function Header({ scrolled, navItems, ctaHref, ctaLabel, logoHref = '#hero' }) {
  const { t } = useLanguage()
  const [menuOpen, setMenuOpen] = useState(false)
  const triggerRef = useRef(null)

  return (
    <nav className={scrolled ? 'scrolled' : ''}>
      <a href={logoHref} className="nav-logo"><Farol size={22} aria-hidden="true" /> ONDA</a>

      <ul className="nav-links">
        {navItems.map((item) => (
          <li key={item.path}>
            <a href={item.path}>{item.label}</a>
          </li>
        ))}
      </ul>

      <div className="nav-right">
        <LanguageSwitcher className="nav-lang-desktop" />
        <a href={ctaHref} className="nav-cta">{ctaLabel ?? t('nav.agendar')}</a>

        <button
          type="button"
          ref={triggerRef}
          className="mobile-nav-toggle"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span className="mobile-nav-toggle-bar" />
          <span className="mobile-nav-toggle-bar" />
          <span className="mobile-nav-toggle-bar" />
        </button>
      </div>

      <MobileNav
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        items={navItems}
        triggerRef={triggerRef}
      />
    </nav>
  )
}
