// Passos numerados (círculo + título + descrição) — usado no Método da Home
// (4 passos), no processo do Software (6) e nos 3 passos da página Contacto.
// As classes continuam a vir por prop em vez de fixas: as 3 páginas já têm
// tratamentos visuais ligeiramente diferentes (tamanhos de círculo, hover)
// e esta etapa não força uma uniformização visual — só partilha a lógica
// (mapear items, numerar automaticamente) que estava copiada em cada página.
//
// `reveal`: os passos acendem em sequência ao atravessar o ecrã, com uma
// linha de progresso por cima (mesma linguagem do Método da Home). CSS em
// src/styles/shared.js (.steps-reveal), lógica em useStepsReveal()
// (src/hooks/scrollEffects.js) — a página que o usa tem de chamar o hook.
export default function ProcessSteps({ items, listClassName, stepClassName, numClassName, titleClassName, descClassName, fadeIn = true, reveal = false }) {
  const listClass = [listClassName, reveal && 'steps-reveal', fadeIn && 'fade-in'].filter(Boolean).join(' ')
  const list = (
    <div className={listClass}>
      {items.map((step, i) => (
        <div key={i} className={stepClassName}>
          <div className={numClassName}>{step.num ?? String(i + 1).padStart(2, '0')}</div>
          <div className={titleClassName}>{step.title}</div>
          <div className={descClassName}>{step.desc}</div>
        </div>
      ))}
    </div>
  )
  if (!reveal) return list
  return (
    <>
      <div className="steps-progress" aria-hidden="true"><div className="steps-progress-fill" /></div>
      {list}
    </>
  )
}
