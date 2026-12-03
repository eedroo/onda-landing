import { useState } from 'react'

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`faq-item${open ? ' open' : ''}`} onClick={() => setOpen(!open)}>
      <div className="faq-q">
        {q}
        <span className="faq-toggle">+</span>
      </div>
      <div className="faq-a">{a}</div>
    </div>
  )
}

// Componente reutilizável: recebe a lista de perguntas/respostas por prop,
// não tem conteúdo embutido — pronto para ser usado em Solutions, páginas
// de serviço, etc. no Sprint 2.
export default function FaqAccordion({ items }) {
  return (
    <div className="faq-grid fade-in">
      {items.map((item, i) => <FaqItem key={i} q={item.q} a={item.a} />)}
    </div>
  )
}
