import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import LanguageSwitcher from './LanguageSwitcher.jsx'

// Painel de navegação mobile — hambúrguer acessível:
// - aria-expanded no botão que o abre (gerido pelo Header)
// - fecha com Escape, clique fora, ou ao selecionar uma página
// - foco move-se para o painel ao abrir e volta ao botão ao fechar
// - Tab fica preso dentro do painel enquanto aberto (sem fugir para o fundo da página)
export default function MobileNav({ open, onClose, items, triggerRef }) {
  const panelRef = useRef(null)
  const firstLinkRef = useRef(null)

  useEffect(() => {
    if (!open) return

    firstLinkRef.current?.focus()

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (e.key !== 'Tab') return
      const focusable = panelRef.current?.querySelectorAll('a[href], button')
      if (!focusable || focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    const onClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target) && e.target !== triggerRef?.current) {
        onClose()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onClickOutside)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onClickOutside)
      document.body.style.overflow = ''
      triggerRef?.current?.focus()
    }
  }, [open, onClose, triggerRef])

  if (!open) return null

  return (
    <div
      className="mobile-nav-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Navegação"
      ref={panelRef}
    >
      <ul className="mobile-nav-links">
        {items.map((item, i) => (
          <li key={item.path}>
            {item.path.startsWith('#') ? (
              <a
                href={item.path}
                ref={i === 0 ? firstLinkRef : undefined}
                onClick={onClose}
              >
                {item.label}
              </a>
            ) : (
              <Link
                to={item.path}
                ref={i === 0 ? firstLinkRef : undefined}
                onClick={onClose}
              >
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
      <LanguageSwitcher className="mobile-nav-lang" />
    </div>
  )
}
