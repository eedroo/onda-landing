import { useEffect, useState } from 'react'

// Observa todos os elementos .fade-in da página e adiciona .visible quando
// entram no viewport (ver animação em src/styles/shared.js). Partilhado por
// todas as páginas — qualquer uma que use a classe .fade-in precisa disto.
export function useFadeIn() {
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
      { threshold: 0.12 }
    )
    document.querySelectorAll('.fade-in').forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [])
}

// Estado "scrolled" do nav (fundo/blur ao passar 60px) — partilhado por
// todas as páginas que usam <Header scrolled={...} />.
export function useNavScroll() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', h, { passive: true })
    return () => window.removeEventListener('scroll', h)
  }, [])
  return scrolled
}
