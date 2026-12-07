// Botão/CTA partilhado por qualquer página. `style` continua a aceitar
// overrides pontuais (tamanho, espaçamento) exatamente como os `<a
// className="btn-primary">` que substitui tinham — nenhuma instância muda
// de aparência ao passar a usar este componente. O que muda: uma alteração
// transversal ao estilo base dos botões (.btn-primary/.btn-ghost em
// src/styles/shared.js) deixa de precisar de ser repetida em cada página.
export default function Button({ variant = 'primary', href, onClick, style, className = '', children }) {
  const base = variant === 'ghost' ? 'btn-ghost' : 'btn-primary'
  return (
    <a href={href} className={className ? `${base} ${className}` : base} style={style} onClick={onClick}>
      {children}
    </a>
  )
}
