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

// Progresso de um elemento a atravessar o ecrã: 0 quando o topo ainda está
// no fundo da janela, 1 quando já passou bem o centro (35% da altura).
// Usado pelas secções curtas, sem pin/sticky, que só reagem enquanto
// atravessam o ecrã (Método/Projetos/Creative/CTA da Home, passos).
export function sectionProgress(el) {
  const r = el.getBoundingClientRect()
  const vh = window.innerHeight
  const start = vh, end = vh * 0.35
  return Math.max(0, Math.min(1, (start - r.top) / (start - end)))
}

// Passos que acendem em sequência (<ProcessSteps reveal />): preenche a
// .steps-progress-fill imediatamente antes da lista e marca cada passo com
// .lit à medida que a lista atravessa o ecrã. Com prefers-reduced-motion
// não corre — o CSS mostra tudo aceso.
export function useStepsReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lists = Array.from(document.querySelectorAll('.steps-reveal'))
    if (!lists.length) return
    const onScroll = () => {
      lists.forEach((list) => {
        const p = sectionProgress(list)
        const fill = list.previousElementSibling?.querySelector('.steps-progress-fill')
        if (fill) fill.style.transform = `scaleX(${p.toFixed(3)})`
        const steps = Array.from(list.children)
        steps.forEach((el, i) => el.classList.toggle('lit', p >= (i + 0.5) / steps.length))
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
}
