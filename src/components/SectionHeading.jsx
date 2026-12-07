// O par "label + título [+ subtítulo]" que abre quase todas as secções do
// site (13 instâncias entre Home e Software antes desta extração). `title`
// e `sub` aceitam qualquer ReactNode (ex: <LineBreak/> a meio do título).
// `titleStyle`/`subStyle` preservam os overrides pontuais que já existiam
// por instância (tamanho de fonte maior, texto centrado, etc.) sem obrigar
// todas as secções a ficarem visualmente idênticas.
export default function SectionHeading({ label, title, sub, titleStyle, subStyle, titleClassName = 'section-title', subClassName = 'section-sub' }) {
  return (
    <>
      <p className="section-label">{label}</p>
      <h2 className={titleClassName} style={titleStyle}>{title}</h2>
      {sub && <p className={subClassName} style={subStyle}>{sub}</p>}
    </>
  )
}
