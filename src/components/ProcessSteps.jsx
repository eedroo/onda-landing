// Passos numerados (círculo + título + descrição) — usado no Método da Home
// (4 passos), no processo do Software (6) e nos 3 passos da página Contacto.
// As classes continuam a vir por prop em vez de fixas: as 3 páginas já têm
// tratamentos visuais ligeiramente diferentes (tamanhos de círculo, hover)
// e esta etapa não força uma uniformização visual — só partilha a lógica
// (mapear items, numerar automaticamente) que estava copiada em cada página.
export default function ProcessSteps({ items, listClassName, stepClassName, numClassName, titleClassName, descClassName, fadeIn = true }) {
  return (
    <div className={fadeIn ? `${listClassName} fade-in` : listClassName}>
      {items.map((step, i) => (
        <div key={i} className={stepClassName}>
          <div className={numClassName}>{step.num ?? String(i + 1).padStart(2, '0')}</div>
          <div className={titleClassName}>{step.title}</div>
          <div className={descClassName}>{step.desc}</div>
        </div>
      ))}
    </div>
  )
}
