// "Genérico vs. o que a Onda constrói" — usado em Home (Diferencial) e
// Software (secção 6), JSX literalmente igual nas duas, só o conteúdo muda.
// `note` é opcional (só o Software tem a ressalva sobre nem sempre construir
// de raiz ser a melhor opção).
export default function ComparisonSection({ id, label, title, genericTitle, customTitle, genericItems, customItems, note }) {
  return (
    <section id={id}>
      <div className="fade-in">
        <p className="section-label">{label}</p>
        <h2 className="section-title">{title}</h2>
      </div>
      <div className="dif-grid fade-in">
        <div className="dif-card">
          <div className="dif-card-title">{genericTitle}</div>
          <div className="dif-items">
            {genericItems.map((item, i) => (
              <div key={i} className="dif-item strike"><div className="dif-dot gray" />{item}</div>
            ))}
          </div>
        </div>
        <div className="dif-card" style={{ borderColor: 'rgba(61,142,255,0.2)' }}>
          <div className="dif-card-title" style={{ color: 'var(--accent)' }}>{customTitle}</div>
          <div className="dif-items">
            {customItems.map((item, i) => (
              <div key={i} className="dif-item highlight"><div className="dif-dot blue" />{item}</div>
            ))}
          </div>
        </div>
      </div>
      {note && <p className="comparison-note">{note}</p>}
    </section>
  )
}
