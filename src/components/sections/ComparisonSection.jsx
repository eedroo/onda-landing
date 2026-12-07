// "Genérico vs. o que a Onda constrói" — duas colunas editoriais separadas
// por uma linha fina, sem caixas (Sprint 2.5, Etapa D: substituiu o padrão
// de dois cartões lado a lado, para não repetir a mesma linguagem de "caixa
// com fundo" do .plano-box, que fica como o único momento desse tipo no
// site). `note` é opcional (só o Software tem a ressalva sobre nem sempre
// construir de raiz ser a melhor opção).
export default function ComparisonSection({ id, label, title, genericTitle, customTitle, genericItems, customItems, note }) {
  return (
    <section id={id}>
      <div className="fade-in">
        <p className="section-label">{label}</p>
        <h2 className="section-title">{title}</h2>
      </div>
      <div className="comparison-columns fade-in">
        <div className="comparison-col">
          <div className="comparison-col-title comparison-col-title-generic">{genericTitle}</div>
          <div className="comparison-items">
            {genericItems.map((item, i) => (
              <p key={i} className="comparison-item comparison-item-generic">{item}</p>
            ))}
          </div>
        </div>
        <div className="comparison-divider" aria-hidden="true" />
        <div className="comparison-col">
          <div className="comparison-col-title comparison-col-title-custom">{customTitle}</div>
          <div className="comparison-items">
            {customItems.map((item, i) => (
              <p key={i} className="comparison-item comparison-item-custom">{item}</p>
            ))}
          </div>
        </div>
      </div>
      {note && <p className="comparison-note">{note}</p>}
    </section>
  )
}
